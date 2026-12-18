/**
 * Canonical schemas live in studio/schemas/ — they import the `sanity`
 * package, which is only installed inside the studio package (the
 * website itself carries zero Sanity dependencies), and Node module
 * resolution requires the importing file to live under studio/.
 * This shim keeps the conventional sanity/schemas entry point.
 */
export { schemaTypes } from "../../studio/schemas";
export { category } from "../../studio/schemas/category";
export { template } from "../../studio/schemas/template";
