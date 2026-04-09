using FinanceApp.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace FinanceApp.Api.Controllers;

[ApiController]
[Route("api/summary")]
public class SummaryController(ISummaryService summaryService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get() => Ok(await summaryService.GetDashboardAsync());
}
