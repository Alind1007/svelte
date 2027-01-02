import { flushSync } from 'svelte';
import { assert_ok, test } from '../../assert';

export default test({
	async test({ assert, target }) {
		const [rows, columns] = target.querySelectorAll('button');
		const groups = Array.from(target.querySelectorAll('svg'), (svg) => {
			const [row] = svg.querySelectorAll('g');
			const [cell] = row.querySelectorAll('rect');
			return { row, cell };
		});

		for (const separate of [false, true]) {
			const positions = groups.map(({ cell }) => cell.getBoundingClientRect());
			rows.click();
			if (separate) flushSync();
			columns.click();
			flushSync();

			await new Promise(requestAnimationFrame);
			await new Promise(requestAnimationFrame);

			// Spreads can change when the row moves relative to the cell measurement.
			for (const [i, { row, cell }] of groups.entries()) {
				const before = positions[i];
				const animations = [row, cell].map((node) => {
					const [animation] = node.getAnimations();
					assert_ok(animation);
					animation.pause();
					animation.currentTime = 0;
					return animation;
				});

				const start = cell.getBoundingClientRect();
				assert.equal(start.left, before.left);
				assert.equal(start.top, before.top);
				for (const animation of animations) animation.cancel();
			}
		}
	}
});
