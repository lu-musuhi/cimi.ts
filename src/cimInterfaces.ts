/* eslint-disable @typescript-eslint/naming-convention */

/**
 * CIM DateTime type - DMTF datetime format (DSP0004)
 *
 * **Timestamp format:** yyyymmddhhmmss.mmmmmmsutc (25 characters)
 * Example: "19980525133015.000000-300" (May 25, 1998, 1:30:15 PM EST)
 * Where:
 * - yyyy = 4-digit year
 * - mm = month (01-12)
 * - dd = day (01-31)
 * - hh = hour (00-23)
 * - mm = minute (00-59)
 * - ss = second (00-59)
 * - mmmmmm = microseconds (000000-999999)
 * - s = + or - (direction of UTC offset)
 * - utc = offset from UTC in minutes (000-999)
 *
 * **Interval format:** ddddddddhhmmss.mmmmmm:000 (25 characters)
 * Example: "00000001132312.000000:000" (1 day, 13h, 23m, 12s)
 * Where:
 * - dddddddd = number of days (8 digits)
 * - hh = remaining hours (00-23)
 * - mm = remaining minutes (00-59)
 * - ss = remaining seconds (00-59)
 * - mmmmmm = remaining microseconds (000000-999999)
 * - : = colon indicates interval
 * - 000 = UTC offset (always 000 for intervals)
 */
export type CimDateTime = string;

/**
 * CIM_Job serialization interface
 * Represents the JSON structure for CIM_Job per DMTF schema
 */
export interface CIM_Job_JSON {
    DeleteOnCompletion: boolean;
    ElapsedTime: CimDateTime;
    ErrorCode: number;
    ErrorDescription: string;
    JobRunTimes: number;
    JobStatus: string;
    LocalOrUtcTime: number;
    Notify: string;
    OtherRecoveryAction: string | null;
    Owner: string;
    PercentComplete: number;
    Priority: number;
    RecoveryAction: number;
    RunDay: number;
    RunDayOfWeek: number;
    RunMonth: number;
    RunStartInterval: CimDateTime | null;
    ScheduledStartTime: CimDateTime | null;
    StartTime: CimDateTime | null;
    TimeSubmitted: CimDateTime;
    UntilTime: CimDateTime | null;
}

/**
 * CIM Recovery Action enumeration
 * Defines what action should be taken when a job fails
 */
export enum CIM_RecoveryAction {
    UNKNOWN = 0,
    OTHER = 1,
    DO_NOT_CONTINUE = 2,
    CONTINUE_WITH_NEXT_JOB = 3,
    RE_RUN_JOB = 4,
    RUN_RECOVERY_JOB = 5
}

/**
 * CIM LocalOrUtcTime enumeration
 * Indicates whether times are local or UTC
 */
export enum CIM_LocalOrUtcTime {
    LOCAL_TIME = 1,
    UTC_TIME = 2
}

/**
 * ============================================================================
 * CIM Property Interfaces
 * ============================================================================
 *
 * These interfaces define the PUBLIC contracts for CIM classes.
 *
 * Architecture:
 * 1. Interfaces define what properties/methods exist (public contract)
 * 2. Classes implement interfaces with private/protected fields (encapsulation)
 * 3. Data structures extend interfaces directly (object literals work)
 * 4. Behavioral classes extend CIM classes (get methods + state machines)
 *
 * Example:
 * ```typescript
 * // Interface (contract)
 * interface ICIM_ManagedElement {
 *   caption?: string;
 *   generation?: number;
 * }
 *
 * // Class implements interface (encapsulation)
 * class CIM_ManagedElement implements ICIM_ManagedElement {
 *   private _caption: string;
 *   get caption() { return this._caption; }
 * }
 *
 * // Data extends interface (object literals)
 * interface IMemObject extends ICIM_ManagedElement {
 *   id: string;
 * }
 * const obj: IMemObject = { id: '123', caption: 'Test' }; // Works!
 *
 * // Behavior extends class (methods)
 * class MemoryJob extends CIM_ConcreteJob {
 *   // Gets incrementGeneration(), state machine methods
 * }
 * ```
 */

/**
 * ICIM_ManagedElement interface
 *
 * Public contract for CIM_ManagedElement class.
 * Use this for data structures that need CIM metadata but not CIM behavior.
 *
 * Properties:
 * - caption: Short textual description (max 64 chars)
 * - description: Full textual description
 * - elementName: User-friendly name for the element
 * - generation: Monotonically increasing version counter
 * - instanceID: Unique identifier within the namespace (opaque string)
 */
export interface ICIM_ManagedElement {
  caption?: string;
  description?: string;
  elementName?: string;
  generation?: number;
  instanceID?: string;
}

/**
 * ICIM_ManagedSystemElement interface
 *
 * Adds health and operational status tracking.
 */
export interface ICIM_ManagedSystemElement extends ICIM_ManagedElement {
  installDate?: string;           // CIM DateTime format
  name?: string;                   // Label by which object is known
  operationalStatus?: number[];    // Array of operational status codes
  statusDescriptions?: string[];   // Human-readable status descriptions
  healthState?: number;            // 5=OK, 10=Degraded/Warning, 25=Critical, etc.
  communicationStatus?: number;    // 2=CommunicationOK, 3=LostCommunication, etc.
  primaryStatus?: number;          // Overall status: 1=OK, 2=Degraded, 3=Error
}

/**
 * ICIM_LogicalElement interface
 *
 * Base for logical devices and system components.
 * Doesn't add new properties, just semantic grouping.
 */
export interface ICIM_LogicalElement extends ICIM_ManagedSystemElement {
  // No additional properties beyond ManagedSystemElement
}

/**
 * ICIM_EnabledLogicalElement interface
 *
 * Adds state machine properties for enabled/disabled lifecycle.
 */
export interface ICIM_EnabledLogicalElement extends ICIM_LogicalElement {
  enabledState?: number;                // 2=Enabled, 3=Disabled, 5=NotApplicable, etc.
  otherEnabledState?: string;           // Description when enabledState=1 (Other)
  requestedState?: number;              // Requested target state
  enabledDefault?: number;              // Default state after initialization
  timeOfLastStateChange?: string;       // CIM DateTime of last state change
  availableRequestedStates?: number[];  // Valid state transition targets
  transitioningToState?: number;        // Target state during transition (16)
}

/**
 * ICIM_Service interface
 *
 * Service-level metadata and lifecycle properties.
 */
export interface ICIM_Service extends ICIM_EnabledLogicalElement {
  systemCreationClassName?: string;  // Scoping class for System
  systemName?: string;                // Scoping name for System
  creationClassName?: string;         // Class name used to create instance
  primaryOwnerName?: string;          // Primary owner/contact
  primaryOwnerContact?: string;       // Contact info (phone, email)
  startMode?: string;                 // "Automatic" | "Manual"
  started?: boolean;                  // Is service currently started?
}

/**
 * ICIM_Job interface
 *
 * Base job properties (abstract - use ICIM_ConcreteJob for instances).
 */
export interface ICIM_Job extends ICIM_LogicalElement {
  deleteOnCompletion?: boolean;       // Auto-delete when complete
  elapsedTime?: string;               // CIM DateTime interval
  errorCode?: number;                 // Error code if failed
  errorDescription?: string;          // Human-readable error
  jobRunTimes?: number;               // How many times to run (1=once)
  jobStatus?: string;                 // "New", "Running", "Completed", etc.
  localOrUtcTime?: number;            // 1=Local, 2=UTC
  notify?: string;                    // Notification target (email, URL)
  otherRecoveryAction?: string;       // Description when recoveryAction=1
  owner?: string;                     // Who owns this job
  percentComplete?: number;           // 0-100
  priority?: number;                  // 0-255 (higher = more priority)
  recoveryAction?: number;            // What to do on failure
  runDay?: number;                    // Day of month (-31 to 31)
  runDayOfWeek?: number;              // -7 to 7 (Sunday=0)
  runMonth?: number;                  // 1-12
  runStartInterval?: string;          // CIM DateTime interval
  scheduledStartTime?: string;        // CIM DateTime
  startTime?: string;                 // CIM DateTime when started
  timeSubmitted?: string;             // CIM DateTime when submitted
  untilTime?: string;                 // CIM DateTime when job expires
}

/**
 * ICIM_ConcreteJob interface
 *
 * Concrete job instance with state and parameters.
 */
export interface ICIM_ConcreteJob extends ICIM_Job {
  instanceID: string;                 // Required: unique job instance ID
  jobState?: number;                  // 2=New, 3=Starting, 4=Running, 7=Completed, etc.
  timeBeforeRemoval?: string;         // CIM DateTime interval before auto-removal
}

/**
 * ICIM_Collection interface
 *
 * Grouping of managed elements.
 * CIM_Collection is just a type alias in standard, adds no new properties.
 */
export interface ICIM_Collection extends ICIM_ManagedElement {
  // No additional properties in base CIM_Collection
  // Use for grouping/organizing other managed elements
}
