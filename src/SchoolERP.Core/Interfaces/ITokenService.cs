using SchoolERP.Core.Entities;
using System.Collections.Generic;

namespace SchoolERP.Core.Interfaces
{
    public interface ITokenService
    {
        string CreateToken(ApplicationUser user, IList<string> roles);
    }
}
