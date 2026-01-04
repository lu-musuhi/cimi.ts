/* eslint-disable @typescript-eslint/naming-convention */
export const enum cim_sysElementPrimaryStatus {
    UNKNOWN = 0,
    OK = 1,
    DEGRADED = 2,
    ERROR = 3,
    DMTF_RESERVED = 0x8000,
    VENDOR_RESERVED = 0x8001
}

export const enum cim_sysElementOperatingStatus {
    UNKNOWN = 0,
    NOT_AVAILABLE = 1,
    SERVICING = 2,
    STARTING = 3,
    STOPPING = 4,
    STOPPED = 5,
    ABORTED = 6,
    DORMANT = 7,
    COMPLETED = 8,
    MIGRATING = 9,
    EMIGRATING = 10,
    IMMIGRATING = 11,
    SNAPSHOTTING = 12,
    SHUTTING_DOWN = 13,
    IN_TEST = 14,
    TRANSITIONING = 15,
    IN_SERVICE = 16,
    DMTF_RESERVED = 0x8000,
    VENDOR_RESERVED = 0x8001
}

export const enum cim_sysElementHealthState {
    UNKNOWN = 0,
    OK = 5,
    DEGRADED_WARNING = 10,
    MINOR_FAILURE = 15,
    MAJOR_FAILURE = 20,
    CRITICAL_FAILURE = 25,
    NON_RECOVERABLE_ERROR = 30,
    DMTF_RESERVED = 32768
}

export const enum cim_sysElementDetailedStatus {
    NOT_AVAILABLE = 0,
    NO_ADDITIONAL_INFORMATION = 1,
    STRESSED = 2,
    PREDICTIVE_FAILURE = 3,
    NON_RECOVERABLE_ERROR = 4,
    SUPPORTING_ENTITY_IN_ERROR = 5,
    DMTF_RESERVED = 0x8000,
    VENDOR_RESERVED = 0x8001
}

export const enum cim_sysElementCommunicationStatus {
    UNKNOWN = 0,
    NOT_AVAILABLE = 1,
    COMMUNICATION_OK = 2,
    LOST_COMMUNICATION = 3,
    NO_CONTACT = 4,
    DMTF_RESERVED = 0x8000,
    VENDOR_RESERVED = 0x8001
}

export const enum cim_sysElementOperationalStatus {
    UNKNOWN = 0,
    OTHER = 1,
    OK = 2,
    DEGRADED = 3,
    STRESSED = 4,
    PREDICTIVE_FAILURE = 5,
    ERROR = 6,
    NON_Recoverable_Error = 7,
    STARTING = 8,
    STOPPING = 9,
    STOPPED = 10,
    IN_SERVICE = 11,
    NO_CONTACT = 12,
    LOST_COMMUNICATION = 13,
    ABORTED = 14,
    DORMANT = 15,
    SUPPORTING_ENTITY_IN_ERROR = 16,
    COMPLETED = 17,
    POWER_MODE = 18,
    RELOCATING = 19,
    DMTF_RESERVED = 0x8000,
    VENDOR_RESERVED = 0x8001
}