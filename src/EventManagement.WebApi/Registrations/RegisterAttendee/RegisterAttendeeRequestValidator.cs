namespace EventManagement.WebApi.Registrations.RegisterAttendee;

using EventManagement.WebApi.Data;
using EventManagement.WebApi.Events;
using FluentValidation;

internal sealed class RegisterAttendeeRequestValidator : AbstractValidator<RegisterAttendeeRequest>
{
	private const int MaxNameLength = 100;

	// The longest address that email systems accept
	private const int MaxEmailLength = 254;

	public RegisterAttendeeRequestValidator(EventStore store, TimeProvider timeProvider)
	{
		this.RuleFor(request => request.Body.Name)
			.NotEmpty().WithMessage("Enter a name.")
			.MaximumLength(MaxNameLength).WithMessage($"Use {MaxNameLength} characters or fewer.");

		this.RuleFor(request => request.Body.Email)
			.Cascade(CascadeMode.Stop)
			.NotEmpty().WithMessage("Enter an email address.")
			.MaximumLength(MaxEmailLength).WithMessage($"Use {MaxEmailLength} characters or fewer.")
			.EmailAddress().WithMessage("Enter a valid email address, such as name@example.com.")
			.Custom((email, context) =>
			{
				if (!store.Events.TryGetValue(context.InstanceToValidate.EventId, out var storedEvent))
				{
					// The handler returns a 404
					return;
				}

				if (!timeProvider.IsInFuture(storedEvent.StartsAt))
				{
					context.AddFailure(nameof(RegisterAttendeeRequest.EventId), "This event has already started.");
				}
				else if (storedEvent.RegistrationsByEmail.ContainsKey(email.Trim()))
				{
					// Before the capacity check, so someone who already has a place isn't told that the event is full
					context.AddFailure("This person is already registered.");
				}
				else if (storedEvent.RegistrationsByEmail.Count >= storedEvent.MaxCapacity)
				{
					context.AddFailure(nameof(RegisterAttendeeRequest.EventId), "This event is full.");
				}
			});
	}
}
