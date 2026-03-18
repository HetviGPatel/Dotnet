using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Repositories
{
    public interface IAuthRepository
    {
        Task<User?> LoginAsync(string email, string password);
        Task<bool> RegisterAsync(User user, string password);
        Task<bool> UserExistsAsync(string email);
    }
}
