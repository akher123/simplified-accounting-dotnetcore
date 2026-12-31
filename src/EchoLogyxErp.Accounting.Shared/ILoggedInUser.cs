namespace EchoLogyxErp.Accounting.Shared
{
    public interface ILoggedInUser
    {
        long UserId { get; set; }
        long CompanyId { get; set; }

    }
}
