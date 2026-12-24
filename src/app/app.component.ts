import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DrawingComponent } from './components/drawing.component';
import { FindingsComponent } from './components/findings.component';
import { WorldStageComponent } from './components/world-stage.component';
import {
  ABOUT_STEPS, ANGULAR_SERVICES, HACKATHON_BUILDS, OTHER_WORK, QA_SERVICES, SECURITY_POINTS, SITE_CONTACT, STOPS,
} from './data/portfolio.data';

@Component({
  selector: 'app-root',
  imports: [NgTemplateOutlet, DrawingComponent, FindingsComponent, WorldStageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  host: { '[class.flat]': 'flat()' },
})
export class AppComponent {
  readonly contact = SITE_CONTACT;
  readonly stops = STOPS;
  readonly liftOrder = [...STOPS].reverse();
  readonly securityPoints = SECURITY_POINTS;
  readonly qaServices = QA_SERVICES;
  readonly builds = HACKATHON_BUILDS;
  readonly others = OTHER_WORK;
  readonly angularServices = ANGULAR_SERVICES;
  readonly steps = ABOUT_STEPS;

  readonly stop = signal(-1);
  readonly menuOpen = signal(false);
  readonly copied = signal(false);
  /** True when the browser can't draw the 3D building. The page then stands on its own. */
  readonly flat = signal(false);

  copyEmail(): void {
    navigator.clipboard?.writeText(this.contact.email).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2200);
    });
  }
}
