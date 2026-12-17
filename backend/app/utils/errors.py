"""Custom application exceptions and structured error helpers."""


class ResumeAppError(Exception):
    """Base application exception with HTTP status code and machine-readable code."""

    def __init__(
        self,
        message: str,
        status_code: int = 400,
        error_code: str = "BAD_REQUEST",
    ) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.error_code = error_code


class InvalidFileError(ResumeAppError):
    """Raised when an uploaded file fails validation."""

    def __init__(self, message: str, error_code: str = "INVALID_FILE") -> None:
        super().__init__(message=message, status_code=400, error_code=error_code)


class FileTooLargeError(ResumeAppError):
    """Raised when an uploaded file exceeds the configured limit."""

    def __init__(self, max_mb: int) -> None:
        super().__init__(
            message=f"File size exceeds the maximum allowed limit of {max_mb} MB.",
            status_code=413,
            error_code="FILE_TOO_LARGE",
        )


class PDFExtractionError(ResumeAppError):
    """Raised when PDF text extraction fails or yields no readable text."""

    def __init__(self, message: str, error_code: str = "PDF_EXTRACTION_FAILED") -> None:
        super().__init__(message=message, status_code=422, error_code=error_code)
