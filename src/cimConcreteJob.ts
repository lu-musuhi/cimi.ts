/* eslint-disable @typescript-eslint/naming-convention */
import { type CIM_Job_JSON, type CimDateTime } from './cimInterfaces.js';
import { CIM_Job } from './cimJob.js';
import { cim_StateChangeReturn } from './logicalElementTypes.js';
export interface CIM_JobInParameters {
    notify: string;
    priority?: number;
    untilTimeMs?: number;
    timeBeforeRemovalMs?: number;
};

export type CIM_JobOutParameters = Record<string, unknown>;
/**
 * CIM_ConcreteJob.JobState value map
 * Matches the CIM ValueMap 2..12
 */
export enum JobState {
    NEW = 2,
    STARTING = 3,
    RUNNING = 4,
    SUSPENDED = 5,
    SHUTTING_DOWN = 6,
    COMPLETED = 7,
    TERMINATED = 8,
    KILLED = 9,
    EXCEPTION = 10,
    SERVICE = 11,
    QUERY_PENDING = 12
}

/**
 * Extended JSON representation for CIM_ConcreteJob
 * (extends the base CIM_Job JSON with ConcreteJob properties)
 */
export interface CIM_ConcreteJob_JSON extends CIM_Job_JSON {
    InstanceID: string;
    JobState: number;
    TimeOfLastStateChange: CimDateTime | null;
    TimeBeforeRemoval: CimDateTime;
    JobInParameters: string | null;
    JobOutParameters: string | null;
}
/**
 * CIM_ConcreteJob - Concrete and instantiable unit of work.
 *
 * @extends CIM_Job
 *
 * @version 2.38.0
 * @umlPackagePath CIM::Core::CoreElements
 * @dmtfSpec DSP0004 - DMTF CIM Schema 2.7
 *
 * @description
 * A concrete version of Job. This class represents a generic and instantiable
 * unit of work, such as a batch or a print job.
 */
export abstract class CIM_ConcreteJob extends CIM_Job {
    private static readonly FIVE_MINUTES = 5 * 60 * 1000;
    // =====================================================================
    // LAYER 1: Runtime properties
    // =====================================================================
    protected _instanceIdStr: string;
    protected _jobInParametersObj: CIM_JobInParameters;
    protected _jobOutParametersObj: CIM_JobOutParameters;
    protected _jobStateValue: JobState;
    protected _timeOfLastStateChangeMs: number;
    protected _timeBeforeRemovalMs: number; // TimeBeforeRemoval as interval in ms
    // =====================================================================
    // LAYER 2: Runtime API (camelCase getters / setters)
    // =====================================================================

    /**
     * InstanceID uniquely identifies the instance within the namespace.
     *
     * @cimProperty InstanceID
     * @key true
     */
    get instanceId(): string {
        return this._instanceIdStr;
    }

    /**
     * JobState indicates the operational state of the Job.
     *
     * @cimProperty JobState
     */
    get jobState(): JobState {
        return this._jobStateValue;
    }

    /**
     * The date/time when the state of the Job last changed.
     *
     * @cimProperty TimeOfLastStateChange
     */
    get timeOfLastStateChangeMs(): number {
        return this._timeOfLastStateChangeMs;
    }

    /**
     * The amount of time the Job is retained after completion.
     *
     * @cimProperty TimeBeforeRemoval
     * @write true
     * @required true
     */
    get timeBeforeRemovalMs(): number {
        return this._timeBeforeRemovalMs;
    }

    set timeBeforeRemovalMs(value: number) {
        if (value < 0) {
            throw new Error("TimeBeforeRemoval must be >= 0 ms");
        }
        this._timeBeforeRemovalMs = value;
    }

    /**
     * Job input parameters as a strongly typed runtime object.
     *
     * @cimProperty JobInParameters
     * @embeddedObject true
     */
    get jobInParameters(): CIM_JobInParameters {
        return this._jobInParametersObj;
    }

    /**
     * Job output parameters as a strongly typed runtime object.
     *
     * @cimProperty JobOutParameters
     * @embeddedObject true
     */
    get jobOutParameters(): CIM_JobOutParameters {
        return this._jobOutParametersObj;
    }

    protected set jobOutParameters(value: CIM_JobOutParameters) {
        this._jobOutParametersObj = value;
    }

    // =====================================================================
    // Construction
    // =====================================================================

    /**
     * @param instanceId  CIM_ConcreteJob.InstanceID
     * @param caption     CIM_ManagedSystemElement.Caption
     * @param description CIM_ManagedSystemElement.Description
     * @param elementName CIM_ManagedSystemElement.ElementName
     * @param name        CIM_Job.Name (user-friendly name, not required to be unique)
     * @param jobInParameters  Strongly typed job input parameters
     * @param priority    CIM_Job.Priority (0..4294967295), lower = more urgent
     * @param untilTimeMs Optional absolute "until" time (ms since epoch) for CIM_Job.UntilTime
     * @param timeBeforeRemovalMs TimeBeforeRemoval interval in ms (default 5 minutes)
     */
    constructor(
        instanceId: string,
        caption: string,
        description: string,
        elementName: string,
        name: string,
        jobInParameters: CIM_JobInParameters,
    ) {
        const priority = jobInParameters.priority ?? 255;
        const untilTimeMs = jobInParameters.untilTimeMs ?? undefined;
        super(caption, description, elementName, name, priority, untilTimeMs);

        this._instanceIdStr = instanceId;
        this._jobInParametersObj = jobInParameters;
        this._jobOutParametersObj = {};
        this._jobStateValue = JobState.NEW;
        this._timeOfLastStateChangeMs = Date.now();
        this._timeBeforeRemovalMs = jobInParameters.timeBeforeRemovalMs ?? CIM_ConcreteJob.FIVE_MINUTES;

        // propagate notify to base class (CIM_Job.Notify)
        this.notify = jobInParameters.notify;
    }

    /**
     * Request a state change for the job.
     *
     * This mirrors CIM_ConcreteJob.RequestStateChange:
     *  - requestedState corresponds to JobState values (Start, Suspend, Terminate, Kill, Service...)
     *  - timeoutMs is an optional timeout interval (ms). 0 = no timeout requirement.
     *
     * Return codes are from RequestStateChangeResult.
     */
    RequestStateChange(
        requestedState: JobState,
        timeoutMs = 0,
    ): cim_StateChangeReturn {
        // Is this state currently supported by this instance?
        if (!this.isJobStateSupported(requestedState)) {
            // << THIS is where you see "currently unsupported" >>
            return cim_StateChangeReturn.NOT_SUPPORTED;
        }

        // No change needed
        if (this._jobStateValue === requestedState) {
            return cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR;
        }

        return this.changeJobState(requestedState, timeoutMs);
    }

    /**
     * Internal dispatcher for state transitions.
     * Concrete subclasses implement the actual work in setJobStateRunning().
     */
    private changeJobState(
        requestedState: JobState,
        timeoutMs: number,
    ): cim_StateChangeReturn {
        let result: cim_StateChangeReturn;

        switch (requestedState) {
            case JobState.RUNNING:
                // Enter transitional state STARTING
                this._jobStateValue = JobState.STARTING;
                this._timeOfLastStateChangeMs = Date.now();
                // Concrete implementation sets final RUNNING state
                result = this.setStateRunning(timeoutMs);
                break;

            case JobState.SUSPENDED:
                result = this.setStateSuspended(timeoutMs);
                break;

            case JobState.COMPLETED:
                // Enter transitional state SHUTTING_DOWN
                this._jobStateValue = JobState.SHUTTING_DOWN;
                this._timeOfLastStateChangeMs = Date.now();
                // Concrete implementation sets final COMPLETED state
                result = this.setStateCompleted(timeoutMs);
                break;

            case JobState.TERMINATED:
                // Enter transitional state SHUTTING_DOWN
                this._jobStateValue = JobState.SHUTTING_DOWN;
                this._timeOfLastStateChangeMs = Date.now();
                // Concrete implementation sets final TERMINATED state
                result = this.setStateTerminated(timeoutMs);
                break;

            case JobState.KILLED:
                // Immediate - no transitional state
                result = this.setStateKilled(timeoutMs);
                break;

            case JobState.EXCEPTION:
                // Immediate - no transitional state
                result = this.setStateException(timeoutMs);
                break;

            case JobState.SERVICE:
                result = this.setStateService(timeoutMs);
                break;

            case JobState.QUERY_PENDING:
                result = this.setStateQueryPending(timeoutMs);
                break;

            // Transitional states cannot be requested directly
            case JobState.STARTING:
            case JobState.SHUTTING_DOWN:
                result = cim_StateChangeReturn.INVALID_PARAMETER;
                break;

            default:
                result = cim_StateChangeReturn.NOT_SUPPORTED;
        }

        // Update timestamp once for successful state changes
        if (result === cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR) {
            this._timeOfLastStateChangeMs = Date.now();
        }

        return result;
    }


    // =====================================================================
    // Business logic hook
    // =====================================================================
    // =====================================================================
    // Abstract state transition methods
    // Concrete implementations manage all state changes and CIM properties
    // =====================================================================

    /**
     * Complete transition to RUNNING state.
     *
     * At entry: _jobStateValue = STARTING (timestamp already set by abstract class)
     *
     * Concrete implementation must:
     * 1. Set _startTimeMs = Date.now() (when work begins)
     * 2. Perform startup work
     * 3. Set _jobStateValue = JobState.RUNNING
     *
     * Do NOT set _timeOfLastStateChangeMs - abstract class handles it automatically
     */
    protected abstract setStateRunning(timeoutMs: number): cim_StateChangeReturn;

    /**
     * Transition to SUSPENDED state.
     * Default: NOT_SUPPORTED
     */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    protected setStateSuspended(timeoutMs: number): cim_StateChangeReturn {
        void timeoutMs;
        return cim_StateChangeReturn.NOT_SUPPORTED;
    }
    /**
     * Complete transition to COMPLETED state.
     *
     * At entry: _jobStateValue = SHUTTING_DOWN (timestamp already set by abstract class)
     *
     * Concrete implementation should:
     * 1. Perform cleanup
     * 2. Set error properties (_errorCodeValue = 0, _errorDescriptionStr, etc.)
     * 3. Set _jobStateValue = JobState.COMPLETED
     *
     * Do NOT set _timeOfLastStateChangeMs - abstract class handles it automatically
     */
    protected abstract setStateCompleted(timeoutMs: number): cim_StateChangeReturn;

    /**
     * Complete transition to TERMINATED state.
     *
     * At entry: _jobStateValue = SHUTTING_DOWN (timestamp already set by abstract class)
     *
     * Concrete implementation should:
     * 1. Perform cleanup
     * 2. Set error properties
     * 3. Set _jobStateValue = JobState.TERMINATED
     *
     * Do NOT set _timeOfLastStateChangeMs - abstract class handles it automatically
     */
    protected abstract setStateTerminated(timeoutMs: number): cim_StateChangeReturn;

    /**
     * Transition to KILLED state (immediate, no shutdown transition).
     *
     * Concrete implementation should:
     * 1. Set error properties
     * 2. Set _jobStateValue = JobState.KILLED
     *
     * Do NOT set _timeOfLastStateChangeMs - abstract class handles it automatically
     */
    protected abstract setStateKilled(timeoutMs: number): cim_StateChangeReturn;

    /**
     * Transition to EXCEPTION state (immediate, error condition).
     *
     * Concrete implementation should:
     * 1. Set error properties (_errorCodeValue, _errorDescriptionStr)
     * 2. Set _jobStateValue = JobState.EXCEPTION
     *
     * Do NOT set _timeOfLastStateChangeMs - abstract class handles it automatically
     */
    protected abstract setStateException(timeoutMs: number): cim_StateChangeReturn;

    /**
     * Transition to SERVICE state.
     * Default: NOT_SUPPORTED
     */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    protected setStateService(timeoutMs: number): cim_StateChangeReturn {
        void timeoutMs;
        return cim_StateChangeReturn.NOT_SUPPORTED;
    }
    /**
     * Transition to QUERY_PENDING state.
     * Default: NOT_SUPPORTED
     */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    protected setStateQueryPending(timeoutMs: number): cim_StateChangeReturn {
        void timeoutMs;
        return cim_StateChangeReturn.NOT_SUPPORTED;
    }
    /**
     * Which job states are currently supported by this instance.
     * Default: RUNNING and all terminal states (COMPLETED, TERMINATED, KILLED, EXCEPTION).
     * STARTING and SHUTTING_DOWN are transitional and cannot be requested directly.
     * Override in subclasses to enable optional states (SUSPENDED, SERVICE, QUERY_PENDING).
     */
    protected isJobStateSupported(state: JobState): boolean {
        switch (state) {
            // Core operational states
            case JobState.RUNNING:
            case JobState.COMPLETED:
            case JobState.TERMINATED:
            case JobState.KILLED:
            case JobState.EXCEPTION:
                return true;

            // Transitional states - cannot be requested directly
            case JobState.STARTING:
            case JobState.SHUTTING_DOWN:
                return false;

            // Optional states - override to enable
            case JobState.SUSPENDED:
            case JobState.SERVICE:
            case JobState.QUERY_PENDING:
            default:
                return false;
        }
    }
    // =====================================================================
    // Serialization
    // =====================================================================

    /**
     * Serialize JobInParameters as a string suitable for CIM JobInParameters.
     * For now we use JSON; you can replace this with real embedded CIM instance
     * ("__JobInParameters") if you need strict DMTF compliance.
     */
    protected serializeJobInParameters(): string | null {
        if (!this._jobInParametersObj) {
            return null;
        }
        return JSON.stringify(this._jobInParametersObj);
    }
    /**
     * Serialize JobOutParameters as a string suitable for CIM JobOutParameters.
     */
    protected serializeJobOutParameters(): string | null {
        if (!this._jobOutParametersObj ||
            Object.keys(this._jobOutParametersObj).length === 0) {
            return null;
        }
        return JSON.stringify(this._jobOutParametersObj);
    }

    /**
     * Convert to CIM-compliant JSON, extending CIM_Job_JSON
     * with CIM_ConcreteJob properties.
     */
    override toJSON(): CIM_ConcreteJob_JSON {
        const base: CIM_Job_JSON = super.toJSON();

        const timeOfLastStateChangeCim: CimDateTime | null =
            this._timeOfLastStateChangeMs
                ? this.msToCimDateTime(this._timeOfLastStateChangeMs)
                : null;

        const timeBeforeRemovalCim: CimDateTime =
            this.msToCimInterval(this._timeBeforeRemovalMs);

        return {
            ...base,
            InstanceID: this._instanceIdStr,
            JobState: this._jobStateValue,
            TimeOfLastStateChange: timeOfLastStateChangeCim,
            TimeBeforeRemoval: timeBeforeRemovalCim,
            JobInParameters: this.serializeJobInParameters(),
            JobOutParameters: this.serializeJobOutParameters(),
        };
    }
}
