/* eslint-disable @typescript-eslint/naming-convention */
export enum cim_logicalElementEnabledDefault {
    ENABLED = 2,
    DISABLED = 3,
    NOT_APPLICABLE = 5,
    ENABLED_BUT_OFFLINE = 6,
    NO_DEFAULT = 7,
    QUIESCE = 9,
    DMTF_RESERVED = 32768,
    VENDOR_RESERVED = 65535
}
export enum cim_logicalElementEnabledState {
    UNKNOWN = 0,
    OTHER = 1,
    ENABLED = 2,
    DISABLED = 3,
    SHUTTING_DOWN = 4,
    NOT_APPLICABLE = 5,
    ENABLED_BUT_OFFLINE = 6,
    IN_TEST = 7,
    DEFERRED = 8,
    QUIESCE = 9,
    STARTING = 10,
    DMTF_RESERVED = 11,
    VENDOR_RESERVED = 65535
}

export enum cim_RequestedState {
    UNKNOWN = 0,
    ENABLED = 2,
    DISABLED = 3,
    SHUT_DOWN = 4,
    NO_CHANGE = 5,
    OFFLINE = 6,
    TEST = 7,
    DEFERRED = 8,
    QUIESCE = 9,
    REBOOT = 10,
    RESET = 11,
    NOT_APPLICABLE = 12,
    DMTF_RESERVED = 32768,
    VENDOR_RESERVED = 65535
}

export enum cim_logicalElementAvailableRequestedStates {
    ENABLED = 2,
    DISABLED = 3,
    SHUT_DOWN = 4,
    OFFLINE = 6,
    TEST = 7,
    DEFER = 8,
    QUIESCE = 9,
    REBOOT = 10,
    RESET = 11,
    DMTF_RESERVED = 32768
}

export enum cim_StateChangeReturn {
    COMPLETED_WITH_NO_ERROR = 0,
    NOT_SUPPORTED = 1,
    UNKNOWN_OR_UNSPECIFIED_ERROR = 2,
    CANNOT_COMPLETE_WITHIN_TIMEOUT_PERIOD = 3,
    FAILED = 4,
    INVALID_PARAMETER = 5,
    IN_USE = 6,
    METHOD_PARAMETERS_CHECKED_JOB_STARTED = 4096,
    INVALID_STATE_TRANSITION = 4097,
    USE_OF_TIMEOUT_PARAMETER_NOT_SUPPORTED = 4098,
    BUSY = 4099,
    METHOD_RESERVED = 32767,
    DMTF_RESERVED = 32768,
    VENDOR_SPECIFIC = 65535,
}