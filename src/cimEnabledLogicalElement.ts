/* eslint-disable @typescript-eslint/naming-convention */
import { isSet } from "util/types";
import { CIM_Job } from "./cimJob.js";
import { CIM_LogicalElement } from "./cimLogicalElement.js";
import {
    cim_logicalElementAvailableRequestedStates,
    cim_logicalElementEnabledDefault,
    cim_logicalElementEnabledState,
    cim_RequestedState,
    cim_StateChangeReturn,
} from "./logicalElementTypes.js";

/**
 * CIM_EnabledLogicalElement - Base class for elements that can be enabled and disabled
 *
 * This class extends LogicalElement to abstract the concept of an element that is enabled
 * and disabled, such as a LogicalDevice or a ServiceAccessPoint.
 *
 * @abstract
 * @extends CIM_LogicalElement
 *
 * @version 2.22.0
 * @umlPackagePath CIM::Core::CoreElements
 * @dmtfSpec DSP0004 - DMTF CIM Schema 2.7
 *
 * @description
 * The CIM_EnabledLogicalElement provides a standardized lifecycle management interface for
 * logical elements. It supports various enabled/disabled states and transitions including:
 *
 * **Operational States:**
 * - Enabled (2): Element is executing commands, processing queued commands, and queuing new requests
 * - Disabled (3): Element will not execute commands and drops new requests
 * - Enabled but Offline (6): Element might complete commands but drops new requests
 * - Not Applicable (5): Element does not support being enabled or disabled
 *
 * **Transitional States:**
 * - Starting (10): Element is transitioning to Enabled state, new requests are queued
 * - Shutting Down (4): Element is transitioning to Disabled state (orderly shutdown)
 *
 * **Special States:**
 * - Test (7): Element is in a test state
 * - Deferred (8): Element might complete commands but queues new requests
 * - Quiesce (9): Element is enabled but in restricted mode
 *
 * **Composite State Transitions:**
 * - Reboot: Shut Down → Enabled (orderly restart)
 * - Reset: Disabled → Enabled (immediate restart)
 *
 * @example
 * ```typescript
 * class MyService extends CIM_EnabledLogicalElement {
 *   protected setStateEnabled(): cim_StateChangeReturn {
 *     // Initialize service resources
 *     this._enabledState = cim_logicalElementEnabledState.ENABLED;
 *     return cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR;
 *   }
 *
 *   protected setStateDisabled(): cim_StateChangeReturn {
 *     // Release service resources immediately
 *     this._enabledState = cim_logicalElementEnabledState.DISABLED;
 *     return cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR;
 *   }
 *
 *   protected setStateShutDown(): cim_StateChangeReturn {
 *     // Orderly shutdown - complete pending operations
 *     this._enabledState = cim_logicalElementEnabledState.DISABLED;
 *     return cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR;
 *   }
 * }
 *
 * const service = new MyService('caption', 'description', 'MyService', 'service1');
 * service.requestStateChange(cim_RequestedState.ENABLED);
 * ```
 */
export abstract class CIM_EnabledLogicalElement extends CIM_LogicalElement {
    /**
     * Static class-level configuration of available requested states.
     * Subclasses can override to limit available state transitions.
     *
     * @static
     * @type {cim_logicalElementAvailableRequestedStates[] | null}
     */
    static availableRequestedStates: cim_logicalElementAvailableRequestedStates[] | null = null;

    /** @internal Administrator's default/startup configuration for the Enabled State */
    protected _enabledDefault: cim_logicalElementEnabledDefault;

    /** @internal Current enabled state of the element */
    protected _enabledState: cim_logicalElementEnabledState;

    /** @internal Description when EnabledState is "Other" (1), null otherwise */
    protected _otherEnabledState: string | null;

    /** @internal Last requested or desired state for the element */
    protected _requestedState: cim_RequestedState;

    /** @internal Timestamp (ms) when EnabledState last changed */
    protected _timeOfLastStateChange: number;

    /** @internal Target state to which the instance is transitioning */
    protected _transitioningToState: cim_RequestedState;

    /** @internal Instance-level available requested states (copy of static) */
    protected _availableRequestedStates: cim_logicalElementAvailableRequestedStates[] | null;

    /** @internal Timeout for state change operation */
    protected _requestedTimeOut: number;

    /** @internal Associated job for asynchronous state transitions */
    private _job?: CIM_Job;

    /** @internal Flag indicating if state change requires job creation */
    private _needsJob: boolean;

    /**
     * Sets the administrator's default or startup configuration for the Enabled State.
     *
     * @param {number} value - Default enabled state (must be valid cim_logicalElementEnabledDefault)
     *
     * @cimProperty EnabledDefault
     * @write true
     * @valueMap ["2", "3", "5", "6", "7", "9", "..", "32768..65535"]
     * @values ["Enabled", "Disabled", "Not Applicable", "Enabled but Offline", "No Default", "Quiesce", "DMTF Reserved", "Vendor Reserved"]
     * @default 2 (Enabled)
     */
    set enabledDefault(value: number) {
        if (value in cim_logicalElementEnabledDefault) {
            this._enabledDefault = value;
        }
    }

    /**
     * Gets the current enabled state of the element.
     *
     * EnabledState is an integer enumeration indicating the enabled and disabled states
     * of an element, including transitions between these states.
     *
     * @returns {cim_logicalElementEnabledState} Current enabled state
     *
     * @cimProperty EnabledState
     * @valueMap ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11..32767", "32768..65535"]
     * @values ["Unknown", "Other", "Enabled", "Disabled", "Shutting Down", "Not Applicable",
     *          "Enabled but Offline", "In Test", "Deferred", "Quiesce", "Starting",
     *          "DMTF Reserved", "Vendor Reserved"]
     * @default 5 (Not Applicable)
     * @modelCorrespondence CIM_EnabledLogicalElement.OtherEnabledState
     *
     * @description
     * **State Meanings:**
     * - **Enabled (2)**: Element is/could be executing commands, processes queued commands, queues new requests
     * - **Disabled (3)**: Element won't execute commands, drops new requests
     * - **Shutting Down (4)**: Transitioning to Disabled state
     * - **Not Applicable (5)**: Element doesn't support being enabled/disabled
     * - **Enabled but Offline (6)**: Might complete commands, drops new requests
     * - **Test (7)**: Element is in test state
     * - **Deferred (8)**: Might complete commands, queues new requests
     * - **Quiesce (9)**: Enabled but in restricted mode
     * - **Starting (10)**: Transitioning to Enabled state, new requests queued
     */
    get enabledState() {
        return this._enabledState;
    }

    /**
     * Gets the description of the enabled/disabled state when EnabledState is "Other" (1).
     *
     * @returns {string | null} Description string when EnabledState is Other, null otherwise
     *
     * @cimProperty OtherEnabledState
     * @modelCorrespondence CIM_EnabledLogicalElement.EnabledState
     *
     * @description
     * This property must be set to null when EnabledState is any value other than 1 (Other).
     * When EnabledState is 1, this property provides a vendor-specific description of the state.
     */
    get otherEnabledState() {
        return this._otherEnabledState;
    }

    /**
     * Gets the last requested or desired state for the element.
     *
     * @returns {cim_RequestedState} The requested state
     *
     * @cimProperty RequestedState
     * @valueMap ["0", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "..", "32768..65535"]
     * @values ["Unknown", "Enabled", "Disabled", "Shut Down", "No Change", "Offline", "Test",
     *          "Deferred", "Quiesce", "Reboot", "Reset", "Not Applicable", "DMTF Reserved", "Vendor Reserved"]
     * @default 12 (Not Applicable)
     * @modelCorrespondence CIM_EnabledLogicalElement.EnabledState
     *
     * @description
     * Indicates the last requested state for the element, irrespective of the mechanism through
     * which it was requested. The actual state is represented by EnabledState. This property
     * is provided to compare the last requested and current enabled or disabled states.
     *
     * **Note:** When EnabledState is 5 (Not Applicable), this property has no meaning.
     *
     * **Special States:**
     * - **Unknown (0)**: Last requested state is unknown
     * - **No Change (5)**: Deprecated - use Unknown (0) instead
     * - **Offline (6)**: Transition to Enabled but Offline EnabledState
     * - **Reboot (10)**: Shut Down → Enabled (orderly restart)
     * - **Reset (11)**: Disabled → Enabled (immediate restart)
     *
     * This property is set as the result of a method invocation (such as RequestStateChange),
     * or can be overridden and defined as WRITEable in a subclass. The method approach is
     * considered superior as it allows explicit invocation and return of a result code.
     *
     * If knowledge of the last RequestedState is not supported, the property shall be NULL
     * or have the value 12 (Not Applicable).
     */
    get requestedState() {
        return this._requestedState;
    }

    /**
     * Gets the date/time when the EnabledState last changed.
     *
     * @returns {number} Timestamp in milliseconds since epoch
     *
     * @cimProperty TimeOfLastStateChange
     * @type datetime
     *
     * @description
     * If the state of the element has not changed and this property is populated,
     * then it must be set to a 0 interval value (represented as 0 in milliseconds).
     *
     * If a state change was requested but rejected or not yet processed, this property
     * must not be updated.
     */
    get timeOfLastStateChange() {
        return this._timeOfLastStateChange;
    }

    /**
     * Gets the target state to which the instance is transitioning.
     *
     * @returns {cim_RequestedState} Target state or NO_CHANGE/NOT_APPLICABLE
     *
     * @cimProperty TransitioningToState
     * @valueMap ["0", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", ".."]
     * @values ["Unknown", "Enabled", "Disabled", "Shut Down", "No Change", "Offline",
     *          "Test", "Defer", "Quiesce", "Reboot", "Reset", "Not Applicable", "DMTF Reserved"]
     * @default 12 (Not Applicable)
     * @modelCorrespondence CIM_EnabledLogicalElement.RequestStateChange,
     *                      CIM_EnabledLogicalElement.RequestedState,
     *                      CIM_EnabledLogicalElement.EnabledState
     *
     * @description
     * - Value of 5 (No Change) indicates no transition is in progress
     * - Value of 12 (Not Applicable) indicates implementation doesn't support representing ongoing transitions
     * - Other values identify the state to which the element is transitioning
     */
    get transitioningToState() {
        return this._transitioningToState;
    }

    /**
     * Gets the associated ConcreteJob for asynchronous state transitions.
     *
     * @returns {CIM_Job | null} Reference to the job tracking the state transition, or null
     *
     * @description
     * When a state change operation returns METHOD_PARAMETERS_CHECKED_JOB_STARTED (4096),
     * this property contains a reference to the ConcreteJob created to track the state transition.
     * Returns null if no job is associated or if the state change is synchronous.
     */
    get job(): CIM_Job | null {
        if (isSet(this._job)) return this._job;
        return null;
    }
    /**
     * Constructs a new CIM_EnabledLogicalElement instance.
     *
     * @param caption - Short textual description (one-line string, max 64 characters)
     * @param description - Textual description of the object
     * @param elementName - User-friendly name for the element
     * @param name - Label by which the object is known (max 1024 characters)
     * @param enabledDefault - Administrator's default or startup configuration for the Enabled State
     *                         Default is ENABLED (2)
     *
     * @description
     * Initializes the EnabledLogicalElement with the following default state:
     * - EnabledState: NOT_APPLICABLE (5) - Subclasses should call requestStateChange()
     * - RequestedState: NOT_APPLICABLE (12)
     * - TransitioningToState: NOT_APPLICABLE (12)
     * - TimeOfLastStateChange: 0 (no state change yet)
     *
     * **Note:** This constructor does NOT automatically transition to the enabledDefault state.
     * Subclasses must explicitly call `requestStateChange()` after construction to initialize
     * the element to the desired state.
     *
     * @example
     * ```typescript
     * class MyService extends CIM_EnabledLogicalElement {
     *   constructor() {
     *     super('My Service', 'Service description', 'MyService', 'service1');
     *     // Explicitly request state change after construction
     *     this.requestStateChange(cim_RequestedState.ENABLED);
     *   }
     * }
     * ```
     */
    constructor(
        caption: string,
        description: string,
        elementName: string,
        name: string,
        enabledDefault = cim_logicalElementEnabledDefault.ENABLED,
    ) {
        super(caption, description, elementName, name);
        this._enabledDefault = enabledDefault;
        this._enabledState = cim_logicalElementEnabledState.NOT_APPLICABLE;
        this._otherEnabledState = null;
        this._requestedState = cim_RequestedState.NOT_APPLICABLE;
        this._timeOfLastStateChange = 0;
        this._transitioningToState = cim_RequestedState.NOT_APPLICABLE;
        this._availableRequestedStates =
            (this.constructor as typeof CIM_EnabledLogicalElement).availableRequestedStates;
        this._needsJob = false;
        this._requestedTimeOut = 0;
        /*
         * removed, becuse it ruined lifecylcle - start in inherited classes
        if (enabledDefault === cim_logicalElementEnabledDefault.ENABLED) {
            this.requestStateChange(cim_RequestedState.ENABLED, timeoutPeriod);
        }
        */
    }

    /**
     * Requests that the state of the element be changed to the specified value.
     *
     * When the requested state change takes place, the EnabledState and RequestedState
     * of the element will be the same. Invoking this method multiple times could result
     * in earlier requests being overwritten or lost.
     *
     * @param reqState - The state requested for the element. This information will be
     *                   placed into the RequestedState property if the return code is
     *                   0 (Completed with No Error) or 4096 (Job Started).
     * @param timeout - Maximum amount of time (in milliseconds) that the client expects
     *                  the transition to take. A value of 0 or omitted indicates the
     *                  client has no time requirements for the transition.
     *
     * @returns Return code indicating the result of the state change request
     *
     * @cimMethod RequestStateChange
     * @cimParameter RequestedState (IN) - The requested state
     * @cimParameter TimeoutPeriod (IN) - Timeout period as CIM datetime interval
     * @cimParameter Job (OUT) - Reference to ConcreteJob tracking the state transition
     *
     * @valueMap ["0", "1", "2", "3", "4", "5", "6", "..", "4096", "4097", "4098", "4099", "4100..32767", "32768..65535"]
     * @values ["Completed with No Error", "Not Supported", "Unknown or Unspecified Error",
     *          "Cannot complete within Timeout Period", "Failed", "Invalid Parameter", "In Use",
     *          "DMTF Reserved", "Method Parameters Checked - Job Started", "Invalid State Transition",
     *          "Use of Timeout Parameter Not Supported", "Busy", "Method Reserved", "Vendor Specific"]
     *
     * @description
     * **Return Codes:**
     * - **0 (COMPLETED_WITH_NO_ERROR)**: State change was successfully initiated and completed synchronously
     * - **1 (NOT_SUPPORTED)**: Requested state is not supported by this element
     * - **2 (UNKNOWN_OR_UNSPECIFIED_ERROR)**: State change failed with unspecified error
     * - **3 (CANNOT_COMPLETE_WITHIN_TIMEOUT_PERIOD)**: State transition cannot complete within TimeoutPeriod
     * - **4 (FAILED)**: State change failed
     * - **5 (INVALID_PARAMETER)**: Invalid parameter provided
     * - **6 (IN_USE)**: Element is in use and cannot change state
     * - **4096 (METHOD_PARAMETERS_CHECKED_JOB_STARTED)**: State change initiated, ConcreteJob created
     * - **4097 (INVALID_STATE_TRANSITION)**: Transition from current state to requested state is invalid
     * - **4098 (USE_OF_TIMEOUT_PARAMETER_NOT_SUPPORTED)**: Implementation doesn't support timeout parameter
     * - **4099 (BUSY)**: Element is busy and cannot process the request
     *
     * **Valid Requested States:**
     * - **ENABLED (2)**: Enable the element (start processing)
     * - **DISABLED (3)**: Disable the element immediately (drop all requests)
     * - **SHUT_DOWN (4)**: Orderly transition to Disabled state
     * - **OFFLINE (6)**: Transition to Enabled but Offline state
     * - **TEST (7)**: Enter test mode
     * - **DEFERRED (8)**: Enter deferred mode (queue new requests)
     * - **QUIESCE (9)**: Enter quiesce mode (restricted operation)
     * - **REBOOT (10)**: Shut Down → Enabled (orderly restart)
     * - **RESET (11)**: Disabled → Enabled (immediate restart)
     *
     * **State Transition Behavior:**
     * - If requested state equals current EnabledState, returns COMPLETED_WITH_NO_ERROR immediately
     * - If NO_CHANGE requested, returns COMPLETED_WITH_NO_ERROR without any action
     * - Sets TransitioningToState to the requested state during transition
     * - Updates TimeOfLastStateChange upon successful completion
     * - Resets TransitioningToState to NO_CHANGE after successful synchronous completion
     *
     * **Composite State Transitions:**
     * - **REBOOT**: Performs SHUT_DOWN followed by ENABLED
     * - **RESET**: Performs DISABLED followed by ENABLED
     *
     * @throws {Error} If the requested state is not supported or if state change fails
     *
     * @modelCorrespondence CIM_EnabledLogicalElement.RequestedState
     *
     * @example
     * ```typescript
     * // Enable a service
     * const result = service.requestStateChange(cim_RequestedState.ENABLED);
     * if (result === cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR) {
     *   console.log('Service enabled successfully');
     * }
     *
     * // Orderly shutdown with timeout
     * const result = service.requestStateChange(cim_RequestedState.SHUT_DOWN, 30000);
     * if (result === cim_StateChangeReturn.CANNOT_COMPLETE_WITHIN_TIMEOUT_PERIOD) {
     *   console.log('Shutdown taking longer than 30 seconds');
     * }
     *
     * // Asynchronous state change with job
     * const result = service.requestStateChange(cim_RequestedState.ENABLED);
     * if (result === cim_StateChangeReturn.METHOD_PARAMETERS_CHECKED_JOB_STARTED) {
     *   const job = service.job;
     *   console.log('State change job started:', job?.instanceId);
     * }
     * ```
     */
    requestStateChange(reqState: cim_RequestedState, timeout = 0): cim_StateChangeReturn {
        //requested state is not supported at this moment. Maybe NOT_SUPPORTED not the best return code.
        if (!this.isRequestedStateSupported(reqState)) {
            this.log(`${this.elementName} requested state ${reqState} is not supported`);
            return cim_StateChangeReturn.NOT_SUPPORTED;
        }

        //requested NO_CHANGE... then no change
        if (reqState === cim_RequestedState.NO_CHANGE) {
            return cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR;
        }

        //Is requested state same as enabled? if so return.
        switch (reqState) {
            case cim_RequestedState.ENABLED:
            case cim_RequestedState.DISABLED:
            case cim_RequestedState.SHUT_DOWN:
            case cim_RequestedState.OFFLINE:
            case cim_RequestedState.TEST:
            case cim_RequestedState.DEFERRED:
            case cim_RequestedState.QUIESCE:
                if (this._enabledState === (reqState as unknown as cim_logicalElementEnabledState)) {
                    return cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR;
                }
                break;
            default:
                throw new Error('State (' + reqState + ') is NOT supported');
        }

        this._requestedState = reqState;
        this._transitioningToState = reqState;
        this._enabledState = cim_logicalElementEnabledState.UNKNOWN;
        this._requestedTimeOut = timeout;

        if (!this.changeState(reqState)) {
            throw new Error(`Can't set requested state ${reqState}`);
        }
        if (this._needsJob) {
            const logMessage = `${this.elementName} job started. State change to ${reqState}`;
            this.log(logMessage);
            return cim_StateChangeReturn.METHOD_PARAMETERS_CHECKED_JOB_STARTED;
        }

        this._timeOfLastStateChange = Date.now();
        const logMessage = `${this.elementName} state is ${this._enabledState}`;
        this.log(logMessage);
        this._transitioningToState = cim_RequestedState.NO_CHANGE;
        return cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR;
    }

    /**
     * Internal state transition dispatcher.
     * Delegates to appropriate abstract state handler methods.
     *
     * @param requestedState - The requested state to transition to
     * @returns True if state change was successful, false otherwise
     * @throws {Error} If the requested state is not supported
     *
     * @internal
     *
     * @description
     * This method orchestrates state transitions by:
     * 1. Delegating to concrete state handler methods (setStateEnabled, setStateDisabled, etc.)
     * 2. Handling composite state transitions (REBOOT, RESET)
     * 3. Validating the final state is not UNKNOWN or OTHER
     *
     * **Composite State Handling:**
     * - REBOOT: Calls requestStateChange(SHUT_DOWN) followed by requestStateChange(ENABLED)
     * - RESET: Calls requestStateChange(DISABLED) followed by requestStateChange(ENABLED)
     *
     * **Unsupported States:**
     * The following states are recognized but not implemented (no-op):
     * - NO_CHANGE, OFFLINE, TEST, DEFERRED
     * Subclasses should override this method if they need to support these states.
     */
    private changeState(requestedState: cim_RequestedState): boolean {
        let result: cim_StateChangeReturn = cim_StateChangeReturn.UNKNOWN_OR_UNSPECIFIED_ERROR;

        switch (requestedState) {
            case cim_RequestedState.ENABLED:
                result = this.setStateEnabled();
                break;
            case cim_RequestedState.DISABLED:
                //immediate disabling of the element, such that it will not execute or accept any commands or processing requests.
                result = this.setStateDisabled();
                break;
            case cim_RequestedState.SHUT_DOWN:
                //orderly transition to the Disabled state
                result = this.setStateShutDown();
                break;
            case cim_RequestedState.NO_CHANGE:
                break;
            case cim_RequestedState.OFFLINE:
                break;
            case cim_RequestedState.TEST:
                break;
            case cim_RequestedState.DEFERRED:
                break;
            case cim_RequestedState.REBOOT:
                this._requestedState = requestedState;
                result = this.requestStateChange(cim_RequestedState.SHUT_DOWN);
                result = this.requestStateChange(cim_RequestedState.ENABLED);
                break;
            case cim_RequestedState.RESET:
                this._requestedState = requestedState;
                result = this.requestStateChange(cim_RequestedState.DISABLED);
                result = this.requestStateChange(cim_RequestedState.ENABLED);
                break;
            default:
                throw new Error('State (' + requestedState + ') is NOT supported');
        }

        if (
            result === cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR ||
            result === cim_StateChangeReturn.METHOD_PARAMETERS_CHECKED_JOB_STARTED
        ) {
            this._requestedState = requestedState;
        }

        if (
            this._enabledState === cim_logicalElementEnabledState.UNKNOWN ||
            this._enabledState === cim_logicalElementEnabledState.OTHER
        ) {
            return false;
        }
        return true;
    }

    /**
     * Checks if a requested state is supported by this element.
     *
     * @param state - The state to check for support
     * @returns True if the state is supported, false otherwise
     *
     * @internal
     *
     * @description
     * This method checks the _availableRequestedStates array to determine if
     * a particular state transition is supported by the current element instance.
     *
     * If _availableRequestedStates is null, the method returns false (conservative approach).
     * Subclasses can set the static availableRequestedStates property to define which
     * states are supported.
     *
     * @see CIM_EnabledLogicalElement.availableRequestedStates
     */
    private isRequestedStateSupported(state: cim_RequestedState): boolean {
        const ok =
            this._availableRequestedStates == null
                ? undefined
                : this._availableRequestedStates[state];
        return ok === undefined ? false : true;
    }

    /**
     * Transitions the element to the Disabled state.
     *
     * @returns State change return code
     *
     * @abstract
     * @protected
     *
     * @description
     * **Disabled State Semantics:**
     * Immediate disabling of the element such that it will not execute or accept
     * any commands or processing requests. All pending operations should be dropped.
     *
     * **Implementation Requirements:**
     * - Set `this._enabledState = cim_logicalElementEnabledState.DISABLED`
     * - Drop all queued requests
     * - Stop accepting new requests
     * - Abort any in-progress operations (no graceful shutdown)
     * - Return `cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR` on success
     *
     * **Comparison with Shutdown:**
     * Unlike setStateShutDown(), this method should perform immediate disabling
     * without completing pending operations.
     *
     * @example
     * ```typescript
     * protected setStateDisabled(): cim_StateChangeReturn {
     *   // Immediate resource cleanup
     *   this.abortAllOperations();
     *   this.clearRequestQueue();
     *   this._enabledState = cim_logicalElementEnabledState.DISABLED;
     *   return cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR;
     * }
     * ```
     */
    protected abstract setStateDisabled(): cim_StateChangeReturn;

    /**
     * Transitions the element to the Enabled state.
     *
     * @returns State change return code
     *
     * @abstract
     * @protected
     *
     * @description
     * **Enabled State Semantics:**
     * The element is or could be executing commands, will process any queued commands,
     * and queues new requests.
     *
     * **Implementation Requirements:**
     * - Set `this._enabledState = cim_logicalElementEnabledState.ENABLED`
     * - Initialize resources needed for operation
     * - Start accepting and processing requests
     * - Process any queued requests
     * - Return `cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR` on success
     * - Return `cim_StateChangeReturn.FAILED` if initialization fails
     *
     * **Transitional State:**
     * The caller sets EnabledState to STARTING before invoking this method.
     * This method should transition from STARTING to ENABLED.
     *
     * @example
     * ```typescript
     * protected setStateEnabled(): cim_StateChangeReturn {
     *   try {
     *     // Initialize service resources
     *     this.initializeConnections();
     *     this.startProcessing();
     *     this._enabledState = cim_logicalElementEnabledState.ENABLED;
     *     return cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR;
     *   } catch (error) {
     *     this._enabledState = cim_logicalElementEnabledState.DISABLED;
     *     return cim_StateChangeReturn.FAILED;
     *   }
     * }
     * ```
     */
    protected abstract setStateEnabled(): cim_StateChangeReturn;

    /**
     * Transitions the element to the Disabled state via orderly shutdown.
     *
     * @returns State change return code
     *
     * @abstract
     * @protected
     *
     * @description
     * **Shut Down State Semantics:**
     * Orderly transition to the Disabled state. Unlike immediate disabling,
     * shutdown should complete pending operations before transitioning to Disabled.
     *
     * **Implementation Requirements:**
     * - Complete or gracefully abort in-progress operations
     * - Stop accepting new requests (drop them)
     * - Release resources in an orderly fashion
     * - Set `this._enabledState = cim_logicalElementEnabledState.DISABLED` when complete
     * - Return `cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR` on success
     *
     * **Transitional State:**
     * The caller sets EnabledState to SHUTTING_DOWN before invoking this method.
     * This method should transition from SHUTTING_DOWN to DISABLED.
     *
     * **Comparison with Disabled:**
     * Unlike setStateDisabled(), this method should gracefully complete pending
     * operations before transitioning to Disabled state.
     *
     * **Timeout Considerations:**
     * If shutdown cannot complete within the timeout period specified in
     * requestStateChange(), implementations may return
     * `cim_StateChangeReturn.CANNOT_COMPLETE_WITHIN_TIMEOUT_PERIOD` and set
     * `this._needsJob = true` to indicate asynchronous completion via a job.
     *
     * @example
     * ```typescript
     * protected setStateShutDown(): cim_StateChangeReturn {
     *   // Graceful shutdown sequence
     *   this.stopAcceptingNewRequests();
     *   this.completeInProgressOperations();
     *   this.releaseResources();
     *   this._enabledState = cim_logicalElementEnabledState.DISABLED;
     *   return cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR;
     * }
     * ```
     */
    protected abstract setStateShutDown(): cim_StateChangeReturn;
}
