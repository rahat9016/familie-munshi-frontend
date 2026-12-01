import * as Yup from "yup";
import { MAX_FILE_BYTES } from "../utils/documentUtils";

/** `file` field: required unless the record already has one (`hasExistingFile`). */
export const documentFileSchema = Yup.mixed<File>()
  .nullable()
  .default(null)
  .when("hasExistingFile", {
    is: false,
    then: (s) => s.required("File is required"),
  })
  .test(
    "size",
    "File must be 50 MB or smaller",
    (file) => !file || file.size <= MAX_FILE_BYTES
  );
