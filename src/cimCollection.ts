import { CIM_ManagedElement } from "./cimManagedElement.js";

/**
 * CIM_Collection - Common superclass for collections of ManagedElements.
 *
 * @abstract
 * @extends CIM_ManagedElement
 *
 * @version 2.6.0
 * @umlPackagePath CIM::Core::Collection
 * @dmtfSpec DSP0004 - DMTF CIM Schema 2.7
 *
 * @description
 * Collection is an abstract class that provides a common superclass for data
 * elements that represent collections of ManagedElements and its subclasses.
 *
 * @note
 * This is currently a structural base with no additional properties; it exists
 * to preserve the CIM type hierarchy for subclasses.
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
export abstract class CIM_Collection extends CIM_ManagedElement {}
