/* eslint-disable @typescript-eslint/naming-convention */
export abstract class CIM_ManagedElement {
    private _caption!: string;
    protected _description: string;
    protected _elementName: string;
    private _generation: number;
    protected _instanceID: string | null;

    protected get generation(): number | null {
        return this._generation;
    }

    protected set instanceID(value: string) {
        this._instanceID = value;
        this.incrementGeneration();
    }
    protected get instanceID(): string | null {
        return this._instanceID;
    }
    protected set caption(value: string) {
        this.checkLength(value, 64);
        this._caption = value;
        this.incrementGeneration();
    }
    protected get caption(): string {
        return this._caption;
    }

    protected get description(): string {
        return this._description;
    }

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