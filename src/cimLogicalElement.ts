/* eslint-disable @typescript-eslint/naming-convention */
import { CIM_ManagedSystemElement } from "./cimManagedSystemElement.js";

/**
 * CIM_LogicalElement - Base class for abstract system components.
 *
 * @abstract
 * @extends CIM_ManagedSystemElement
 *
 * @version 2.6.0
 * @umlPackagePath CIM::Core::CoreElements
 * @dmtfSpec DSP0004 - DMTF CIM Schema 2.7
 *
 * @description
 * CIM_LogicalElement is a base class for all the components of a System that
 * represent abstract system components, such as Files, Processes, or
 * LogicalDevices.
 */
export abstract class CIM_LogicalElement extends CIM_ManagedSystemElement {

}
