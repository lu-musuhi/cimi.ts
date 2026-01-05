/* eslint-disable @typescript-eslint/naming-convention */
import { CIM_EnabledLogicalElement } from "./cimEnabledLogicalElement.js";
import {
    cim_logicalElementEnabledDefault,
    cim_RequestedState,
    cim_StateChangeReturn,
} from './logicalElementTypes.js';
const enum returnCodes {
    OK = 0,
    NOT_SUPPORTED = 1,
    ERROR = 999
}

/**
 * CIM_Service - LogicalElement that represents managed service availability.
 *
 * @abstract
 * @extends CIM_EnabledLogicalElement
 *
 * @version 2.45.0
 * @umlPackagePath CIM::Core::Service
 * @dmtfSpec DSP0004 - DMTF CIM Schema 2.7
 *
 * @classConstraint "LoSID != null implies LoSOrgID != null"
 *
 * @description
 * A Service is a LogicalElement that represents the availability of functionality
 * that can be managed. This functionality may be provided by a seperately modeled
 * entity such as a LogicalDevice or a SoftwareFeature, or both. The modeled Service
 * typically provides only functionality required for management of itself or the
 * elements it affects.
 */
export abstract class CIM_Service extends CIM_EnabledLogicalElement {
    private _creationClassName: string;
    private _loSID: string | null;
    private _loSOrgID: string | null;
    protected abstract _primaryOwnerContact: string;
    protected abstract _primaryOwnerName: string;
    private _started: boolean;
    protected abstract _systemCreationClassName: string;
    protected abstract _systemName: string;

    /**
     * CreationClassName indicates the name of the class or subclass used to
     * create the instance. With other key properties, it uniquely identifies
     * instances of this class and subclasses.
     *
     * @cimProperty CreationClassName
     * @key true
     * @maxLen 256
     */
    protected get creationClassName(): string {
        return this._creationClassName;
    }
    /**
     * LoSID identifies the ITIL line of service when present.
     *
     * @cimProperty LoSID
     * @modelCorrespondence CIM_Service.LoSOrgID
     */
    protected get loSID(): string | null {
        return this._loSID;
    }
    /**
     * LoSOrgID identifies the organization that defines the LoSID.
     *
     * @cimProperty LoSOrgID
     * @modelCorrespondence CIM_Service.LoSID
     */
    protected get loSOrgID(): string | null {
        return this._loSOrgID;
    }
    /**
     * Name uniquely identifies the Service and indicates the managed functionality.
     *
     * @cimProperty Name
     * @key true
     * @maxLen 256
     */
    protected override get name(): string {
        return this._name;
    }
    /**
     * PrimaryOwnerContact provides contact information for the service owner.
     *
     * @cimProperty PrimaryOwnerContact
     * @write true
     * @maxLen 256
     */
    protected get primaryOwnerContact(): string {
        return this._primaryOwnerContact;
    }
    /**
     * PrimaryOwnerName provides the name of the primary service owner.
     *
     * @cimProperty PrimaryOwnerName
     * @write true
     * @maxLen 64
     */
    protected get primaryOwnerName(): string {
        return this._primaryOwnerName;
    }
    /**
     * Started indicates whether the Service has been started (true) or stopped (false).
     *
     * @cimProperty Started
     */
    protected get started(): boolean {
        return this._started;
    }
    /**
     * SystemCreationClassName is the CreationClassName of the scoping System.
     *
     * @cimProperty SystemCreationClassName
     * @key true
     * @maxLen 256
     * @propagated CIM_System.CreationClassName
     */
    protected get systemCreationClassName(): string {
        return this._systemCreationClassName;
    }
    /**
     * SystemName is the Name of the scoping System.
     *
     * @cimProperty SystemName
     * @key true
     * @maxLen 256
     * @propagated CIM_System.Name
     */
    protected get systemName(): string {
        return this._systemName;
    }

    protected set creationClassName(value) {
        this.checkLength(value, 256);
        this._creationClassName = value;
    }
    protected set loSID(value: string) {
        this._loSID = value;
    }
    protected set loSOrgID(value: string) {
        this._loSOrgID = value;
    }
    protected override set name(value: string) {
        this.checkLength(value, 256);
        this._name = value;
    }
    protected set primaryOwnerContact(value: string) {
        this.checkLength(value, 256);
        this._primaryOwnerContact = value;
    }
    protected set primaryOwnerName(value: string) {
        this.checkLength(value, 64);
        this._primaryOwnerName = value;
    }
    protected set systemCreationClassName(value: string) {
        this.checkLength(value, 256);
        this._systemCreationClassName = value;
    }
    protected set systemName(value: string) {
        this.checkLength(value, 256);
        this._systemName = value;
    }

    constructor(
        caption: string,
        description: string,
        elementName: string,
        name: string,
        enabledDefault: cim_logicalElementEnabledDefault
    ) {
        super(caption, description, elementName, name, enabledDefault);
        this._loSID = null;
        this._loSOrgID = null;
        this._creationClassName = this.constructor.name;
        this._started = false;
    }

    /**
     * StartService places the Service in the started state.
     *
     * @deprecated Use RequestStateChange (inherited from CIM_EnabledLogicalElement).
     * @param timeoutPeriod - Maximum time (ms) for the transition.
     * @returns returnCodes OK (0), NOT_SUPPORTED (1), or ERROR (999).
     */
    startService(timeoutPeriod: number): returnCodes {
        const result = this.requestStateChange(cim_RequestedState.ENABLED, timeoutPeriod);
        if (
            result !== cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR &&
            result !== cim_StateChangeReturn.METHOD_PARAMETERS_CHECKED_JOB_STARTED
        ) {
            return returnCodes.ERROR;
        }
        return returnCodes.OK;
    }
    /**
     * StopService places the Service in the stopped state.
     *
     * @deprecated Use RequestStateChange (inherited from CIM_EnabledLogicalElement).
     * @param timeoutPeriod - Maximum time (ms) for the transition.
     * @returns returnCodes OK (0), NOT_SUPPORTED (1), or ERROR (999).
     */
    stopService(timeoutPeriod: number): returnCodes {
        const result = this.requestStateChange(cim_RequestedState.SHUT_DOWN, timeoutPeriod);
        if (
            result !== cim_StateChangeReturn.COMPLETED_WITH_NO_ERROR &&
            result !== cim_StateChangeReturn.METHOD_PARAMETERS_CHECKED_JOB_STARTED
        ) {
            return returnCodes.ERROR;
        }

        return returnCodes.OK;
    }
}
