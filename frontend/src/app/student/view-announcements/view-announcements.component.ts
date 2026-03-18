import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AnnouncementService } from '../../services/announcement.service';
import { ClassService } from '../../services/class.service';
import { AnnouncementDto } from '../../models/announcement.model';
import { ClassDto } from '../../models/class.model';

@Component({
  selector: 'app-view-announcements',
  templateUrl: './view-announcements.component.html',
  styleUrls: ['./view-announcements.component.css']
})
export class ViewAnnouncementsComponent implements OnInit {
  classId = '';
  cls: ClassDto | null = null;
  announcements: AnnouncementDto[] = [];
  loading = true;
  filter: 'All' | 'High' | 'Medium' | 'Low' = 'All';
  filterOptions: Array<'All' | 'High' | 'Medium' | 'Low'> = ['All', 'High', 'Medium', 'Low'];

  get filtered(): AnnouncementDto[] {
    if (this.filter === 'All') return this.announcements;
    return this.announcements.filter(a => a.importance === this.filter);
  }

  constructor(
    private route: ActivatedRoute,
    private announcementService: AnnouncementService,
    private classService: ClassService
  ) {}

  ngOnInit(): void {
    this.classId = this.route.snapshot.paramMap.get('classId') || '';
    this.classService.getById(this.classId).subscribe({ next: cls => this.cls = cls });
    this.announcementService.getByClass(this.classId).subscribe({
      next: list => { this.announcements = list; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  setFilter(f: 'All' | 'High' | 'Medium' | 'Low'): void {
    this.filter = f;
  }

  getImportanceBadge(imp: string): string {
    return `badge-${imp.toLowerCase()}`;
  }
}
