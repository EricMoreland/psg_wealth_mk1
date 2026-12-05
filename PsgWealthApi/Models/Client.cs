namespace PsgWealthApi.Models;

public class PortfolioHolding
{
  public int Id { get; set; }
  public string FundName { get; set; } = string.Empty;
  public string AssetClass { get; set; } = string.Empty;
  public decimal CurrentValue { get; set; }
}

public class Client
{
  public int Id { get; set; }
  public string FullName { get; set; } = string.Empty;
  public string RiskProfile { get; set; } = "Moderate";
  public bool IsFicaVerified { get; set; }
  public List<PortfolioHolding> Holdings { get; set; } = [];
  public decimal TotalPortfolioValue => Holdings.Sum(h => h.CurrentValue);
}