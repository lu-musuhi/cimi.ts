import { CIM_LogicalElement } from "./cimLogicalElement.js";
import { CimDateTime, CIM_RecoveryAction, CIM_LocalOrUtcTime, CIM_Job_JSON } from "./cimInterfaces.js";

/* eslint-disable @typescript-eslint/naming-convention */

// CIM data type limits
const UINT16_MAX = 0xFFFF;      // 65535
const UINT32_MAX = 0xFFFFFFFF;  // 4294967295

export abstract class CIM_Job extends CIM_LogicalElement {
    // ===================================================================
    // LAYER 1: Runtime Properties (internal, optimized for performance)
    // ===================================================================
    // Stored as native TypeScript types for efficient operations
    // Naming: _propertyNameMs for timestamps, _propertyNameValue for primitives

    protected _deleteOnCompletionFlag: boolean;
    protected _elapsedTimeMs: number | undefined;
    protected _errorCodeValue: number;
    protected _errorDescriptionStr: string;
    protected _jobRunTimesValue: number;
    protected _jobStatusStr: string;
    protected _localOrUtcTimeValue: CIM_LocalOrUtcTime;
    protected _notifyStr: string;
    protected _otherRecoveryActionStr: string | null;
    protected _ownerStr: string;
    protected _percentCompleteValue: number;
    protected _priorityValue: number;
    protected _recoveryActionValue: CIM_RecoveryAction;
    protected _runDayValue: number; // sint8: -31 to 31
    protected _runDayOfWeekValue: number; // sint8: -7 to 7
    protected _runMonthValue: number; // uint8: 0-11 (0=Jan, 1=Feb, ..., 11=Dec)
    protected _runStartIntervalMs: number | undefined;
    protected _scheduledStartTimeMs: number | undefined;
    protected _startTimeMs: number | undefined;
    protected _timeSubmittedMs: number;
    protected _untilTimeMs: number | undefined;

    // ===================================================================
    // LAYER 2: Runtime API (camelCase getters for your application code)
    // ===================================================================
    // Use these in your JobCenter, Services, and executors

    get deleteOnCompletion(): boolean {
        return this._deleteOnCompletionFlag;
    }

    set deleteOnCompletion(value: boolean) {
        this._deleteOnCompletionFlag = value;
    }

    /**
     * Runtime elapsed time in milliseconds
     */
    get elapsedTimeMs(): number {
        if (this._elapsedTimeMs != null) {
            return this._elapsedTimeMs;
        }
        if (!this._startTimeMs) {
            return 0;
        }
        return Date.now() - this._startTimeMs;
    }

    get errorCode(): number {
        return this._errorCodeValue;
    }

    get errorDescription(): string {
        return this._errorDescriptionStr;
    }

    get jobRunTimes(): number {
        return this._jobRunTimesValue;
    }

    set jobRunTimes(value: number) {
        if (value < 0 || value > UINT32_MAX) {
            throw new Error(`JobRunTimes must be a valid uint32 (0-${UINT32_MAX})`);
        }
        this._jobRunTimesValue = value;
    }

    get jobStatus(): string {
        return this._jobStatusStr;
    }

    get localOrUtcTime(): CIM_LocalOrUtcTime {
        return this._localOrUtcTimeValue;
    }

    get notify(): string {
        return this._notifyStr;
    }

    set notify(value: string) {
        this._notifyStr = value;
    }

    get otherRecoveryAction(): string | null {
        return this._otherRecoveryActionStr;
    }

    get owner(): string {
        return this._ownerStr;
    }

    set owner(value: string) {
        this._ownerStr = value;
    }

    get percentComplete(): number {
        return this._percentCompleteValue;
    }

    set percentComplete(value: number) {
        if (value < 0 || value > 100) {
            throw new Error("PercentComplete must be between 0 and 100");
        }
        this._percentCompleteValue = value;
    }

    get priority(): number {
        return this._priorityValue;
    }

    set priority(value: number) {
        if (value < 0 || value > UINT32_MAX) {
            throw new Error(`Priority must be a valid uint32 (0-${UINT32_MAX})`);
        }
        this._priorityValue = value;
    }

    get recoveryAction(): CIM_RecoveryAction {
        return this._recoveryActionValue;
    }

    get runDay(): number {
        return this._runDayValue;
    }

    set runDay(value: number) {
        // CIM sint8: -31 to 31
        // Positive (1-31): day of month from beginning
        // Negative (-1 to -31): day of month from end (-1 = last day)
        // Zero: reserved/unused
        if (value < -31 || value > 31) {
            throw new Error("RunDay must be between -31 and 31");
        }
        this._runDayValue = value;
    }

    get runDayOfWeek(): number {
        return this._runDayOfWeekValue;
    }

    set runDayOfWeek(value: number) {
        // CIM sint8: -7 to 7
        // -7 to -1: -Saturday to -Sunday (day on or BEFORE RunDay)
        // 0: ExactDayOfMonth (ignore day of week)
        // 1 to 7: Sunday to Saturday (day on or AFTER RunDay)
        if (value < -7 || value > 7) {
            throw new Error("RunDayOfWeek must be between -7 and 7");
        }
        this._runDayOfWeekValue = value;
    }

    get runMonth(): number {
        return this._runMonthValue;
    }

    set runMonth(value: number) {
        // CIM uint8: 0-11
        // 0 = January, 1 = February, ..., 11 = December
        if (value < 0 || value > 11) {
            throw new Error("RunMonth must be between 0 and 11");
        }
        this._runMonthValue = value;
    }

    get runStartIntervalMs(): number | undefined {
        return this._runStartIntervalMs;
    }

    get scheduledStartTimeMs(): number | undefined {
        return this._scheduledStartTimeMs;
    }

    set scheduledStartTimeMs(value: number | undefined) {
        this._scheduledStartTimeMs = value;
    }

    get startTimeMs(): number | undefined {
        return this._startTimeMs;
    }

    get timeSubmittedMs(): number {
        return this._timeSubmittedMs;
    }

    get untilTimeMs(): number | undefined {
        return this._untilTimeMs;
    }

    constructor(caption: string, description: string, elementName: string, name: string, priority: number, untilTimeMs?: number) {
        super(caption, description, elementName, name);

        // Initialize all CIM_Job properties with defaults
        this._deleteOnCompletionFlag = false;
        this._elapsedTimeMs = undefined;
        this._errorCodeValue = 0;
        this._errorDescriptionStr = '';
        this._jobRunTimesValue = 1; // Default per CIM schema
        this._jobStatusStr = '';
        this._localOrUtcTimeValue = CIM_LocalOrUtcTime.UTC_TIME;
        this._notifyStr = '';
        this._otherRecoveryActionStr = null;
        this._ownerStr = '';
        this._percentCompleteValue = 0;
        this._priorityValue = priority;
        this._recoveryActionValue = CIM_RecoveryAction.UNKNOWN;
        this._runDayValue = 0; // 0 = reserved/unused
        this._runDayOfWeekValue = 0; // 0 = ExactDayOfMonth (ignore day of week)
        this._runMonthValue = 0; // 0 = January (per CIM ValueMap)
        this._runStartIntervalMs = undefined;
        this._scheduledStartTimeMs = undefined;
        this._startTimeMs = undefined;
        this._timeSubmittedMs = Date.now();
        this._untilTimeMs = untilTimeMs;
    }

    // ===================================================================
    // Runtime Helper Methods (for job lifecycle management)
    // ===================================================================

    /**
     * Mark job as started - sets StartTime to current time
     */
    protected markStarted(): void {
        this._startTimeMs = Date.now();
    }

    /**
     * Mark job as completed - finalizes ElapsedTime and PercentComplete
     * @param errorCode Error code (0 = success)
     * @param errorDescription Human-readable error description
     */
    protected markCompleted(errorCode = 0, errorDescription = ''): void {
        if (this._startTimeMs != null) {
            this._elapsedTimeMs = Date.now() - this._startTimeMs;
        }
        this._errorCodeValue = errorCode;
        this._errorDescriptionStr = errorDescription;
        this._percentCompleteValue = 100;
        this._jobStatusStr = errorCode === 0 ? 'Completed' : 'Failed';
    }

    /**
     * Set error information for the job
     * @param code Error code (uint16: 0-65535)
     * @param description Human-readable error description
     */
    protected setError(code: number, description: string): void {
        if (code < 0 || code > UINT16_MAX) {
            throw new Error(`ErrorCode must be a valid uint16 (0-${UINT16_MAX})`);
        }
        this._errorCodeValue = code;
        this._errorDescriptionStr = description;
    }

    /**
     * Update job status string
     * JobStatus is a free-form string that provides implementation-specific details
     * @param status Status string
     */
    protected setJobStatus(status: string): void {
        this._jobStatusStr = status;
    }

    // ===================================================================
    // Conversion Helpers (internal)
    // ===================================================================

    /**
     * Convert milliseconds timestamp to CIM DateTime (DMTF format)
     * Format: yyyymmddhhmmss.mmmmmmsutc (25 characters)
     * Example: 19980525133015.000000+000 (UTC)
     *
     * This implementation uses UTC time with +000 offset since
     * _localOrUtcTimeValue defaults to CIM_LocalOrUtcTime.UTC_TIME
     */
    protected msToCimDateTime(ms: number): CimDateTime {
        const d = new Date(ms);

        const yyyy = d.getUTCFullYear().toString().padStart(4, "0");
        const MM = (d.getUTCMonth() + 1).toString().padStart(2, "0");
        const dd = d.getUTCDate().toString().padStart(2, "0");
        const hh = d.getUTCHours().toString().padStart(2, "0");
        const mm = d.getUTCMinutes().toString().padStart(2, "0");
        const ss = d.getUTCSeconds().toString().padStart(2, "0");
        const micro = (d.getUTCMilliseconds() * 1000).toString().padStart(6, "0");

        // UTC time always has +000 offset
        return `${yyyy}${MM}${dd}${hh}${mm}${ss}.${micro}+000`;
    }

    /**
     * Convert milliseconds duration to CIM DateTime interval format (DMTF format)
     * Format: ddddddddhhmmss.mmmmmm:000 (25 characters)
     * Example: "00000001132312.000000:000" (1 day, 13h, 23m, 12s)
     */
    protected msToCimInterval(ms: number): CimDateTime {
        // Clamp negative values to 0 (defensive guard)
        const safeMs = ms < 0 ? 0 : ms;

        const totalSeconds = Math.floor(safeMs / 1000);
        const totalMinutes = Math.floor(totalSeconds / 60);
        const totalHours = Math.floor(totalMinutes / 60);
        const days = Math.floor(totalHours / 24);

        const hours = totalHours % 24;
        const minutes = totalMinutes % 60;
        const seconds = totalSeconds % 60;
        const microseconds = (safeMs % 1000) * 1000; // Convert milliseconds to microseconds

        const dddddddd = days.toString().padStart(8, "0");
        const hh = hours.toString().padStart(2, "0");
        const mm = minutes.toString().padStart(2, "0");
        const ss = seconds.toString().padStart(2, "0");
        const mmmmmm = microseconds.toString().padStart(6, "0");

        return `${dddddddd}${hh}${mm}${ss}.${mmmmmm}:000`;
    }

    // ===================================================================
    // Serialization (CIM-compliant JSON)
    // ===================================================================

    /**
     * Convert to CIM-compliant JSON format
     * Uses PascalCase property names per CIM schema
     *
     * Per CIM convention: All properties defined in the schema are included,
     * even if they have null/undefined values. This matches DMTF CIM-XML encoding
     * where properties are listed even when unset.
     */
    toJSON(): CIM_Job_JSON {
        // Helper to convert undefined to null for JSON serialization
        // JSON.stringify() strips undefined values, but we want null to preserve properties
        const undefToNull = <T>(v: T | undefined): T | null =>
            (v === undefined ? null : v);

        // Properly construct the CIM_Job_JSON object with all properties
        // Use runtime getters for consistency with public API
        const result: CIM_Job_JSON = {
            DeleteOnCompletion: this.deleteOnCompletion,
            ElapsedTime: this.msToCimInterval(this.elapsedTimeMs),
            ErrorCode: this.errorCode,
            ErrorDescription: this.errorDescription,
            JobRunTimes: this.jobRunTimes,
            JobStatus: this.jobStatus,
            LocalOrUtcTime: this.localOrUtcTime,
            Notify: this.notify,
            OtherRecoveryAction: this.otherRecoveryAction,
            Owner: this.owner,
            PercentComplete: this.percentComplete,
            Priority: this.priority,
            RecoveryAction: this.recoveryAction,
            RunDay: this.runDay,
            RunDayOfWeek: this.runDayOfWeek,
            RunMonth: this.runMonth,
            RunStartInterval: undefToNull(
                this.runStartIntervalMs != null
                    ? this.msToCimInterval(this.runStartIntervalMs)
                    : undefined
            ),
            ScheduledStartTime: undefToNull(
                this.scheduledStartTimeMs != null
                    ? this.msToCimDateTime(this.scheduledStartTimeMs)
                    : undefined
            ),
            StartTime: undefToNull(
                this.startTimeMs != null
                    ? this.msToCimDateTime(this.startTimeMs)
                    : undefined
            ),
            TimeSubmitted: this.msToCimDateTime(this.timeSubmittedMs),
            UntilTime: undefToNull(
                this.untilTimeMs != null
                    ? this.msToCimDateTime(this.untilTimeMs)
                    : undefined
            ),
        };

        return result;
    }
}
