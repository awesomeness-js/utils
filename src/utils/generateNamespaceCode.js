export default function generateNamespaceCode({
	nsObj, 
	indentLevel, 
	includeComments, 
	dts, 
	useTabs = true
}) {

	let indentStyle = useTabs ? '\t' : '    ';

	const indent = indentStyle.repeat(indentLevel);
	const indexExport = nsObj.__index;
	let lines = [ '{' ];


	for (const key in nsObj) {

		if (key === '__index') {

			continue;

		}

		const value = nsObj[key];


		if (typeof value === 'object' && value.hasOwnProperty('importVarName')) {

			if (includeComments && value.jsDocComment) {

				const indentedComment = value.jsDocComment
					.split('\n')
					.map((line) => indent + indentStyle + line)
					.join('\n');

				lines.push(indentedComment);
			
			}

			lines.push(dts
				? `${indent}${indentStyle}${key}: typeof ${value.importVarName},`
				: `${indent}${indentStyle}${key}: ${value.importVarName},`
			);
		
		} else {

			const nestedCode = generateNamespaceCode({
				nsObj: value,
				indentLevel: indentLevel + 1,
				includeComments,
				dts
			});

			lines.push(`${indent}${indentStyle}${key}: ${nestedCode},`);
		
		}
	
	}

	lines.push(indent + '}');
	
	if (indexExport) {

		const body = lines.join('\n');
		const children = Object.keys(nsObj).filter((key) => key !== '__index');

		if (children.length === 0) {

			return indexExport.importVarName;

		}

		return dts
			? `typeof ${indexExport.importVarName} & ${body}`
			: `Object.assign(${indexExport.importVarName}, ${body})`;

	}

	return lines.join('\n');

}