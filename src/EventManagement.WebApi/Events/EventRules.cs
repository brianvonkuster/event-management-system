namespace EventManagement.WebApi.Events;

using FluentValidation;

/// <summary>The rules that creating and updating an event share.</summary>
internal static class EventRules
{
	public const string DateNotInFutureMessage = "Choose a date and time in the future.";

	// These keep one request from using an unreasonable amount of memory or screen space
	private const int MaxTitleLength = 100;
	private const int MaxDescriptionLength = 2_000;
	private const int MaxMaxCapacity = 100_000;

	public static void ValidTitle<TRequest>(this IRuleBuilder<TRequest, string> title)
	{
		title
			.NotEmpty().WithMessage("Enter a title.")
			.MaximumLength(MaxTitleLength).WithMessage($"Use {MaxTitleLength} characters or fewer.");
	}

	public static void ValidDescription<TRequest>(this IRuleBuilder<TRequest, string?> description)
	{
		description
			.MaximumLength(MaxDescriptionLength).WithMessage($"Use {MaxDescriptionLength:N0} characters or fewer.");
	}

	public static IRuleBuilderOptions<TRequest, int> ValidMaxCapacity<TRequest>(
		this IRuleBuilder<TRequest, int> maxCapacity)
	{
		return maxCapacity
			.InclusiveBetween(1, MaxMaxCapacity).WithMessage($"Enter a number from 1 to {MaxMaxCapacity:N0}.");
	}

	public static bool IsInFuture(this TimeProvider timeProvider, DateTimeOffset startsAt)
	{
		return startsAt > timeProvider.GetUtcNow();
	}
}
