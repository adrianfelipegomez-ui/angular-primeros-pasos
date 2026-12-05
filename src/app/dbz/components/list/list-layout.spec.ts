import { TestBed } from '@angular/core/testing';
import { DbzModule } from '../../dbz.module';
import { ListComponent } from './list.component';

describe('Character list in narrow containers', () => {
  it('keeps long unbroken names, maximum powers and actions inside the row', async () => {
    await TestBed.configureTestingModule({ imports: [DbzModule] }).compileComponents();
    const fixture = TestBed.createComponent(ListComponent);
    const root = fixture.nativeElement as HTMLElement;
    root.style.display = 'block';
    fixture.componentInstance.characterList = [{ id: 'long', name: 'W'.repeat(80), power: Number.MAX_SAFE_INTEGER }];
    fixture.detectChanges();
    for (const width of [160, 240, 320, 520]) {
      root.style.width = width + 'px';
      const row = root.querySelector('li')!;
      const bounds = row.getBoundingClientRect();
      expect(bounds.width).withContext('container ' + width).toBeGreaterThan(0);
      expect(row.scrollWidth).withContext('container ' + width).toBeLessThanOrEqual(row.clientWidth + 1);
      expect(root.scrollWidth).withContext('container ' + width).toBeLessThanOrEqual(root.clientWidth + 1);
      for (const button of Array.from(row.querySelectorAll('button'))) {
        const buttonBounds = button.getBoundingClientRect();
        expect(buttonBounds.left).withContext('button at ' + width).toBeGreaterThanOrEqual(bounds.left);
        expect(buttonBounds.right).withContext('button at ' + width).toBeLessThanOrEqual(bounds.right + 1);
        expect(button.disabled).toBeFalse();
      }
      expect(row.querySelector('strong')?.textContent).toBe('W'.repeat(80));
      expect(row.textContent).toContain('9.007.199.254.740.991');
    }
    const edit = spyOn(fixture.componentInstance.onEdit, 'emit');
    const remove = spyOn(fixture.componentInstance.onDelete, 'emit');
    const buttons = root.querySelectorAll('button');
    buttons[0].click();
    buttons[1].click();
    expect(edit).toHaveBeenCalledOnceWith(fixture.componentInstance.characterList[0]);
    expect(remove).toHaveBeenCalledOnceWith('long');
    expect(fixture.componentInstance.focusEditButton('long')).toBeTrue();
    expect(document.activeElement).toBe(buttons[0]);
  });
});
