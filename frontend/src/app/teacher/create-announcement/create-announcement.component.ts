import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AnnouncementService } from '../../services/announcement.service';
import { ClassService } from '../../services/class.service';
import { AnnouncementDto, AnnouncementCreateDto, ImportanceLevel } from '../../models/announcement.model';
import { ClassDto } from '../../models/class.model';

@Component({
  selector: 'app-create-announcement',
  templateUrl: './create-announcement.component.html',
  styleUrls: ['./create-announcement.component.css']
})
export class CreateAnnouncementComponent implements OnInit {
  classId = '';
  cls: ClassDto | null = null;
  announcements: AnnouncementDto[] = [];
  loading = true;
  saving = false;
  error = '';
  success = '';
  editingId: string | null = null;

  importanceLevels: ImportanceLevel[] = ['High', 'Medium', 'Low'];
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private announcementService: AnnouncementService,
    private classService: ClassService
  ) {
    this.form = this.fb.group({
      title: ['', Validators.required],
      content: [''],
      importance: ['Medium', Validators.required]
    });
  }

  ngOnInit(): void {
    this.classId = this.route.snapshot.paramMap.get('classId') || '';
    this.classService.getById(this.classId).subscribe({ next: cls => this.cls = cls });
    this.loadAnnouncements();
  }

  loadAnnouncements(): void {
    this.loading = true;
    this.announcementService.getByClass(this.classId).subscribe({
      next: list => { this.announcements = list; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.saving = true;
    this.error = '';

    const dto: AnnouncementCreateDto = { ...this.form.value, classId: this.classId };

    const handleSuccess = () => {
      this.saving = false;
      this.editingId = null;
      this.form.reset({ importance: 'Medium' });
      this.success = 'Announcement saved!';
      this.loadAnnouncements();
      setTimeout(() => this.success = '', 3000);
    };

    const handleError = (err: any) => {
      this.saving = false;
      this.error = err.error?.message || 'Failed to save.';
    };

    if (this.editingId) {
      this.announcementService.update(this.editingId, dto).subscribe({
        next: handleSuccess,
        error: handleError
      });
    } else {
      this.announcementService.create(dto).subscribe({
        next: handleSuccess,
        error: handleError
      });
    }
  }

  editAnnouncement(ann: AnnouncementDto): void {
    this.editingId = ann.id;
    this.form.patchValue({ title: ann.title, content: ann.content, importance: ann.importance });
  }

  deleteAnnouncement(id: string): void {
    if (!confirm('Delete this announcement?')) return;
    this.announcementService.delete(id).subscribe({
      next: () => { this.announcements = this.announcements.filter(a => a.id !== id); }
    });
  }

  cancelEdit(): void {
    this.editingId = null;
    this.form.reset({ importance: 'Medium' });
  }

  getImportanceBadge(imp: string): string {
    return `badge-${imp.toLowerCase()}`;
  }
}
