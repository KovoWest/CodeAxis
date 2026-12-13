package kr.campuscode.submission;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
public record SubmissionRequest(@Positive long problemId, @NotBlank String language,
    @NotBlank @Size(max = 100000) String source) {}
