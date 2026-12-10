import { expect, test } from 'vitest';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { pathToFileURL } from 'url';
import utils from '../index.js';

function writeJs(filePath, content = 'export default () => true;\n') {

	mkdirSync(dirname(filePath), {
		recursive: true
	});
	writeFileSync(filePath, content);

}

test('build generates imports relative to nested destination', async () => {

	const root = join('test', 'buildSpotCheck', 'nested');

	rmSync(root, {
		recursive: true,
		force: true
	});

	const src = join(root, 'sites', 'abetterbibleapp.com', 'api', 'functions');
	const dest = join(root, 'sites', 'abetterbibleapp.com', 'api', 'app.js');
	const functionFile = join(src, 'user', 'bibleVersion.js');

	writeJs(functionFile);

	await utils.build({
		src,
		dest,
		dts: false,
		ignore: [
			'*.test.js'
		]
	});

	const output = readFileSync(dest, 'utf8');

	expect(output).toContain("import _user_bibleVersion from './functions/user/bibleVersion.js';");
	expect(output).not.toContain("./sites/abetterbibleapp.com/api/functions/user/bibleVersion.js");

});

test('build generates correct imports for non-root destination', async () => {

	const root = join('test', 'buildSpotCheck', 'nonRoot');

	rmSync(root, {
		recursive: true,
		force: true
	});

	const src = join(root, 'src');
	const dest = join(root, 'test', 'justATest.js');
	const functionFile = join(src, 'hello.js');

	writeJs(functionFile);
	mkdirSync(dirname(dest), {
		recursive: true
	});

	await utils.build({
		src,
		dest,
		dts: false
	});

	const output = readFileSync(dest, 'utf8');

	expect(output).toContain("import _hello from '../src/hello.js';");

});

test('build generates correct imports for deeper non-root destination', async () => {

	const root = join('test', 'buildSpotCheck', 'deeperNonRoot');

	rmSync(root, {
		recursive: true,
		force: true
	});

	const src = join(root, 'src');
	const dest = join(root, 'test', 'nested', 'justATest.js');
	const functionFile = join(src, 'hello.js');

	writeJs(functionFile);
	mkdirSync(dirname(dest), {
		recursive: true
	});

	await utils.build({
		src,
		dest,
		dts: false
	});

	const output = readFileSync(dest, 'utf8');

	expect(output).toContain("import _hello from '../../src/hello.js';");

});

test('build exposes a folder index.js as the namespace itself', async () => {

	const root = join('test', 'buildSpotCheck', 'folderIndex');
	const src = join(root, 'src');
	const dest = join(root, 'index.js');

	writeJs(join(src, 'random', 'index.js'), 'export default () => "random";\n');
	writeJs(join(src, 'deep', 'sub', 'index.js'), 'export default () => "sub";\n');
	writeJs(join(src, 'mixed', 'index.js'), 'export default () => "mixed";\n');
	writeJs(join(src, 'mixed', 'child.js'), 'export default () => "child";\n');

	await utils.build({
		src,
		dest,
		dts: false
	});

	const app = (await import(pathToFileURL(dest).href)).default;

	expect(app.random()).toBe('random');
	expect(app.random.index).toBeUndefined();
	expect(app.deep.sub()).toBe('sub');
	expect(app.mixed()).toBe('mixed');
	expect(app.mixed.child()).toBe('child');

});
