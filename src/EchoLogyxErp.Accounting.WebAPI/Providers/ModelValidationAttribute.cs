using EchoLogyxErp.Accounting.Shared;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace EchoLogyxErp.Accounting.WebAPI.Providers;

/// <summary>
/// Action filter to check the model state before the controller action is invoked
/// </summary>
[AttributeUsage(AttributeTargets.All, AllowMultiple = false)]
public class ModelValidationAttribute : ActionFilterAttribute
{
    public override void OnActionExecuting(ActionExecutingContext context)
    {
        if (!context.ModelState.IsValid)
        {
            List<string> errors = new List<string>();
            foreach (ModelErrorCollection modelStateVal in context.ModelState.Values.Select(d => d.Errors))
            {
                errors.AddRange(modelStateVal.Select(error =>
                    string.IsNullOrWhiteSpace(error.ErrorMessage)
                        ? error.Exception?.Message
                        : error.ErrorMessage));
            }

            errors = errors.Where(e => !string.IsNullOrWhiteSpace(e)).ToList();
            ResponseMessage<bool> errorMessage =
                new ResponseMessage<bool> { ErrorMessage = string.Join("<br>", errors.Select(x => x)) };
            if (!string.IsNullOrWhiteSpace(errorMessage.ErrorMessage))
            {
                context.Result = new BadRequestObjectResult(errorMessage);
            }
        }
    }
}
