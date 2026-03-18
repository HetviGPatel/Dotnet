using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Services
{
    public interface ITokenService
    {
        string CreateToken(User user);
    }
}
