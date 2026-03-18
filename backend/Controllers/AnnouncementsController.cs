using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartClassroom.Api.Dtos.Announcement;
using SmartClassroom.Api.Models;
using SmartClassroom.Api.Repositories;

namespace SmartClassroom.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AnnouncementsController : ControllerBase
    {
        private readonly IAnnouncementRepository _announcementRepo;

        public AnnouncementsController(IAnnouncementRepository announcementRepo)
        {
            _announcementRepo = announcementRepo;
        }

        [HttpPost]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> Create([FromBody] AnnouncementCreateDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var announcement = new Announcement
            {
                ClassId = dto.ClassId,
                Title = dto.Title,
                Content = dto.Content,
                Importance = dto.Importance
            };

            var created = await _announcementRepo.CreateAsync(announcement);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, new AnnouncementDto
            {
                Id = created.Id,
                ClassId = created.ClassId,
                Title = created.Title,
                Content = created.Content,
                Importance = created.Importance,
                PostedAt = created.PostedAt
            });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var announcement = await _announcementRepo.GetByIdAsync(id);
            if (announcement == null) return NotFound();

            return Ok(new AnnouncementDto
            {
                Id = announcement.Id,
                ClassId = announcement.ClassId,
                Title = announcement.Title,
                Content = announcement.Content,
                Importance = announcement.Importance,
                PostedAt = announcement.PostedAt
            });
        }

        [HttpGet("class/{classId}")]
        public async Task<IActionResult> GetByClass(Guid classId)
        {
            var list = await _announcementRepo.GetByClassAsync(classId);
            var dtos = list.Select(a => new AnnouncementDto
            {
                Id = a.Id,
                ClassId = a.ClassId,
                Title = a.Title,
                Content = a.Content,
                Importance = a.Importance,
                PostedAt = a.PostedAt
            });
            return Ok(dtos);
        }

        [HttpGet("recent")]
        public async Task<IActionResult> GetRecent()
        {
            var list = await _announcementRepo.GetRecentAsync(10);
            var dtos = list.Select(a => new AnnouncementDto
            {
                Id = a.Id,
                ClassId = a.ClassId,
                Title = a.Title,
                Content = a.Content,
                Importance = a.Importance,
                PostedAt = a.PostedAt
            });
            return Ok(dtos);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> Update(Guid id, [FromBody] AnnouncementCreateDto dto)
        {
            var announcement = new Announcement
            {
                Id = id,
                ClassId = dto.ClassId,
                Title = dto.Title,
                Content = dto.Content,
                Importance = dto.Importance
            };

            var updated = await _announcementRepo.UpdateAsync(announcement);
            if (!updated) return NotFound();
            return NoContent();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var deleted = await _announcementRepo.DeleteAsync(id);
            if (!deleted) return NotFound();
            return NoContent();
        }
    }
}
