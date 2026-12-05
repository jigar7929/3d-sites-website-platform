import { TestBed } from '@angular/core/testing';
import { WebsiteKit } from './website-kit';

describe('WebsiteKit', () => {
  it('renders and updates the supplied title', async () => {
    const fixture = TestBed.createComponent(WebsiteKit);
    fixture.componentRef.setInput('title', 'First title');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('First title');

    fixture.componentRef.setInput('title', 'Updated title');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Updated title');
  });
});
