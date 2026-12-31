namespace EchoLogyxErp.Accounting.Shared
{
    public class LoggedInUser : ILoggedInUser
    {
        public long UserId { get; set; }
        public long CompanyId { get; set ; }
    }
}
