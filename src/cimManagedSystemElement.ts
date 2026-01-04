/* eslint-disable @typescript-eslint/naming-convention */
import { CIM_ManagedElement } from "./cimManagedElement.js";
import {
    cim_sysElementCommunicationStatus, cim_sysElementDetailedStatus,
    cim_sysElementHealthState, cim_sysElementOperatingStatus,
    cim_sysElementOperationalStatus, cim_sysElementPrimaryStatus
} from "./sysElementTypes.js";

export abstract class CIM_ManagedSystemElement extends CIM_ManagedElement {
    protected _communicationStatus: cim_sysElementCommunicationStatus;
    protected _detailedStatus: cim_sysElementDetailedStatus;
    protected _healthState: cim_sysElementHealthState;
    protected _installDate: number;
    protected _name = "";
    protected _operatingStatus: cim_sysElementOperatingStatus;
    protected _operationalStatus: cim_sysElementOperationalStatus[];
    protected _statusDescriptions: string[];

    // Computed property - derived from healthState
    protected get primaryStatus(): cim_sysElementPrimaryStatus {
        return this.getPrimaryStatus();
    }

    protected get communicationStatus(): cim_sysElementCommunicationStatus {
        return this._communicationStatus;
    }
    protected set communicationStatus(value: cim_sysElementCommunicationStatus) {
        this._communicationStatus = value;
    }

    protected get detailedStatus(): cim_sysElementDetailedStatus {
        return this._detailedStatus;
    }
    protected set detailedStatus(value: cim_sysElementDetailedStatus) {
        this._detailedStatus = value;
    }

    protected get healthState(): cim_sysElementHealthState {
        return this._healthState;
    }
    protected set healthState(value: cim_sysElementHealthState) {
        this._healthState = value;
        // primaryStatus automatically updates via computed getter
    }

    protected get operatingStatus(): cim_sysElementOperatingStatus {
        return this._operatingStatus;
    }
    protected set operatingStatus(value: cim_sysElementOperatingStatus) {
        this._operatingStatus = value;
    }

    get installDate(): number {
        return this._installDate;
    }
    protected set installDate(value: number) {
        this._installDate = value;
    }

    protected get name(): string {
        return this._name;
    }
    protected set name(value: string) {
        this.checkLength(value, 1024);
        this._name = value;
        this.incrementGeneration();
    }

    constructor(caption: string, description: string, elementName: string, name: string) {
        super(caption, description, elementName);
        this._communicationStatus = cim_sysElementCommunicationStatus.UNKNOWN;
        this._detailedStatus = cim_sysElementDetailedStatus.NOT_AVAILABLE;
        this._healthState = cim_sysElementHealthState.UNKNOWN;
        this._installDate = Date.now();
        this.name = name;
        this._operatingStatus = cim_sysElementOperatingStatus.UNKNOWN;

        this._operationalStatus = new Array<cim_sysElementOperationalStatus>();
        this._statusDescriptions = new Array<string>();
    }

    private getPrimaryStatus(): cim_sysElementPrimaryStatus {
        switch (this._healthState) {
            case cim_sysElementHealthState.UNKNOWN:
                return cim_sysElementPrimaryStatus.UNKNOWN;
            case cim_sysElementHealthState.OK:
                return cim_sysElementPrimaryStatus.OK;
            case cim_sysElementHealthState.DEGRADED_WARNING:
            case cim_sysElementHealthState.MINOR_FAILURE:
                return cim_sysElementPrimaryStatus.DEGRADED;
            case cim_sysElementHealthState.MAJOR_FAILURE:
            case cim_sysElementHealthState.CRITICAL_FAILURE:
            case cim_sysElementHealthState.NON_RECOVERABLE_ERROR:
                return cim_sysElementPrimaryStatus.ERROR;
            default:
                return cim_sysElementPrimaryStatus.UNKNOWN;
        }
    }
}