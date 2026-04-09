using FinanceApp.Api.DTOs;
using FinanceApp.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace FinanceApp.Api.Controllers;

[ApiController]
public class EnvelopesController(IEnvelopeService envelopeService) : ControllerBase
{
    [HttpGet("api/accounts/{accountId:int}/envelopes")]
    public async Task<IActionResult> GetByAccount(int accountId) =>
        Ok(await envelopeService.GetByAccountAsync(accountId));

    [HttpGet("api/envelopes/{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var envelope = await envelopeService.GetByIdAsync(id);
        return envelope is null ? NotFound() : Ok(envelope);
    }

    [HttpPost("api/accounts/{accountId:int}/envelopes")]
    public async Task<IActionResult> Create(int accountId, [FromBody] CreateEnvelopeRequest request)
    {
        var created = await envelopeService.CreateAsync(accountId, request);
        return created is null ? NotFound("Account not found") :
            CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("api/envelopes/{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateEnvelopeRequest request)
    {
        var updated = await envelopeService.UpdateAsync(id, request);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpDelete("api/envelopes/{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await envelopeService.DeleteAsync(id);
        return deleted ? NoContent() : NotFound();
    }
}
