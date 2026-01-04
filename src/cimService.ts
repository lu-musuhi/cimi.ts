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

export abstract class CIM_Service extends CIM_EnabledLogicalElement {
    private _creationClassName: string;
    private _loSID: string | null;
    private _loSOrgID: string | null;
    protected abstract _primaryOwnerContact: string;
    protected abstract _primaryOwnerName: string;
    private _started: boolean;
    protected abstract _systemCreationClassName: string;
    protected abstract _systemName: string;

    protected get creationClassName(): string {
        return this._creationClassName;
    }
    protected get loSID(): string | null {
        return this._loSID;
    }
    protected get loSOrgID(): string | null {
        return this._loSOrgID;
    }
    protected override get name(): string {
        return this._name;
    }
    protected get primaryOwnerContact(): string {
        return this._primaryOwnerContact;
    }
    protected get primaryOwnerName(): string {
        return this._primaryOwnerName;
    }
    protected get started(): boolean {
        return this._started;
    }
    protected get systemCreationClassName(): string {
        return this._systemCreationClassName;
    }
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