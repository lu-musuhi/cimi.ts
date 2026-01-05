/* eslint-disable @typescript-eslint/naming-convention */
/**
 * CIM_ManagedElement - Common superclass for non-association CIM classes.
 *
 * @abstract
 *
 * @version 2.45.0
 * @umlPackagePath CIM::Core::CoreElements
 * @dmtfSpec DSP0004 - DMTF CIM Schema 2.7
 *
 * @description
 * ManagedElement is an abstract class that provides a common superclass (or top
 * of the inheritance tree) for the non-association classes in the CIM Schema.
 */
export abstract class CIM_ManagedElement {
    private _caption!: string;
    protected _description: string;
    protected _elementName: string;
    private _generation: number;
    protected _instanceID: string | null;

    /**
     * Generation is an optional, monotonically increasing property used to
     * identify a particular generation of the represented resource.
     *
     * @cimProperty Generation
     */
    protected get generation(): number | null {
        return this._generation;
    }

    /**
     * InstanceID is an optional unique identifier within the namespace.
     *
     * @cimProperty InstanceID
     */
    protected set instanceID(value: string) {
        this._instanceID = value;
        this.incrementGeneration();
    }
    /**
     * InstanceID is an optional unique identifier within the namespace.
     *
     * @cimProperty InstanceID
     */
    protected get instanceID(): string | null {
        return this._instanceID;
    }
    /**
     * Caption is a short textual description (one-line string) of the object.
     *
     * @cimProperty Caption
     * @maxLen 64
     */
    protected set caption(value: string) {
        this.checkLength(value, 64);
        this._caption = value;
        this.incrementGeneration();
    }
    /**
     * Caption is a short textual description (one-line string) of the object.
     *
     * @cimProperty Caption
     * @maxLen 64
     */
    protected get caption(): string {
        return this._caption;
    }

    /**
     * Description provides a textual description of the object.
     *
     * @cimProperty Description
     */
    protected get description(): string {
        return this._description;
    }

    /**
     * ElementName is a user-friendly name for the object.
     *
     * @cimProperty ElementName
     */
    protected get elementName(): string {
        return this._elementName;
    }

    constructor(caption: string, description: string, elementName: string) {
        this.caption = caption;
        this._description = description;
        this._elementName = elementName;
        this._generation = 0;
        this._instanceID = null;
    }

    /**
     * Increments generation counter (monotonically increasing).
     * Called when the managed element is modified.
     */
    protected incrementGeneration(): void {
        this._generation++;
        // Handle wrapping (as per spec: "may wrap through zero")
        if (this._generation > Number.MAX_SAFE_INTEGER) {
            this._generation = 0;
        }
    }

    /**
     * Validates that a string's UTF-8 byte length does not exceed the specified limit.
     *
     * @param value - The string to validate
     * @param maxBytes - Maximum allowed byte length (UTF-8 encoding)
     * @throws {Error} If the string exceeds the maximum byte length
     *
     * @description
     * This method validates CIM string properties according to their MaxLen constraints.
     * CIM uses UTF-8 byte length, not character count, for validation.
     */
    protected checkLength(value: string, maxBytes: number): void {
        if (Buffer.byteLength(value, "utf8") > maxBytes) {
            throw Error(`Length must be less than or equal to ${maxBytes} bytes (UTF-8).`);
        }
    }

    protected log(message: string) {
        const date = new Date();
        console.log(date.toUTCString() + ": " + message);
    }
}
