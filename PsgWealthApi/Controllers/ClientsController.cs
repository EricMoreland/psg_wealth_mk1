using Microsoft.AspNetCore.Mvc;
using PsgWealthApi.Models;

namespace PsgWealthApi.Controllers;

[ApiController] //like use  app(express.json)
[Route("api/[controller]")] //sets the route name to the file name
public class ClientsController : ControllerBase //class inherits acces to tools from controllerbase(helper methods for http responses and requests)
{
    private static readonly List<Client> SeedClients = //private means list only accesabile in this controller, static means list belongs to class itself
    [
     new Client
        {
            Id = 1,
            FullName = "Thabo Mokoena",
            RiskProfile = "Aggressive",
            IsFicaVerified = true,
            Holdings =
            [
                new PortfolioHolding { Id = 101, FundName = "PSG Equity Fund", AssetClass = "Equities", CurrentValue = 450000m },
                new PortfolioHolding { Id = 102, FundName = "PSG Global Flexible", AssetClass = "Offshore", CurrentValue = 320000m }
            ]
        },
        new Client
        {
            Id = 2,
            FullName = "Annelize van der Merwe",
            RiskProfile = "Conservative",
            IsFicaVerified = false,
            Holdings =
            [
                new PortfolioHolding { Id = 201, FundName = "PSG Income Fund", AssetClass = "Fixed Income", CurrentValue = 890000m }
            ]
        }
    ];

    [HttpGet]
    public ActionResult<List<Client>> GetAllClients()
  {
      return Ok(SeedClients);
  }

  [HttpGet("{id:int}")]
    public ActionResult<Client> GetClientById(int id)
    {
        var client = SeedClients.FirstOrDefault(c => c.Id == id);
        if (client is null)
        {
            return NotFound(new { message = $"Client {id} not found." });
        }
        return Ok(client);
    }

    [HttpPost]
    public ActionResult<Client> CreateClient([FromBody] Client newClient)
    {
        newClient.Id = SeedClients.Any() ? SeedClients.Max(c => c.Id) + 1  : 1;
        
        SeedClients.Add(newClient);

        return CreatedAtAction(nameof(GetClientById), new { id = newClient.Id }, newClient);
    }

    [HttpPut("{id:int}")]
public IActionResult UpdateClient(int id, [FromBody] Client updatedClient)
{
    if (id != updatedClient.Id)
    {
        return BadRequest(new { message = "The route ID must match the client ID in the request body." });
    }

    var existingClient = SeedClients.FirstOrDefault(c => c.Id == id);
    if (existingClient is null)
    {
        return NotFound(new { message = $"Client {id} not found." });
    }

    existingClient.FullName = updatedClient.FullName;
    existingClient.RiskProfile = updatedClient.RiskProfile;
    existingClient.IsFicaVerified = updatedClient.IsFicaVerified;

    return NoContent();
}

    [HttpDelete("{id}")]
    public IActionResult DeleteClient(int id)
    {
        var client = SeedClients.FirstOrDefault(c => c.Id == id);
        if (client == null)
        {
            return NotFound();
        }

        SeedClients.Remove(client);
        return NoContent();
    }
}