using FinanceApp.Api.DTOs;
using FinanceApp.Api.Models;
using FinanceApp.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace FinanceApp.Api.Controllers;

[ApiController]
public class TransactionsController(ITransactionService transactionService) : ControllerBase
{
    [HttpGet("api/accounts/{accountId:int}/transactions")]
    public async Task<IActionResult> GetByAccount(
        int accountId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 25,
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        [FromQuery] TransactionType? type = null,
        [FromQuery] string? search = null) =>
        Ok(await transactionService.GetByAccountAsync(accountId, page, pageSize, from, to, type, search));

    [HttpGet("api/transactions/{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var t = await transactionService.GetByIdAsync(id);
        return t is null ? NotFound() : Ok(t);
    }

    [HttpPost("api/accounts/{accountId:int}/transactions")]
    public async Task<IActionResult> Create(int accountId, [FromBody] CreateTransactionRequest request)
    {
        var (transaction, error) = await transactionService.CreateAsync(accountId, request);
        if (error is not null) return BadRequest(new { error });
        return CreatedAtAction(nameof(GetById), new { id = transaction!.Id }, transaction);
    }

    [HttpPut("api/transactions/{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateTransactionRequest request)
    {
        var (transaction, error) = await transactionService.UpdateAsync(id, request);
        if (error is not null) return BadRequest(new { error });
        return transaction is null ? NotFound() : Ok(transaction);
    }

    [HttpDelete("api/transactions/{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await transactionService.DeleteAsync(id);
        return deleted ? NoContent() : NotFound();
    }

    [HttpPut("api/transactions/{transactionId:int}/allocations")]
    public async Task<IActionResult> ReplaceAllocations(int transactionId, [FromBody] ReplaceAllocationsRequest request)
    {
        var (allocations, error) = await transactionService.ReplaceAllocationsAsync(transactionId, request);
        if (error is not null) return BadRequest(new { error });
        return allocations is null ? NotFound() : Ok(allocations);
    }
}
