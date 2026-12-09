export default function generateNamespaceCode({
	nsObj, 
	indentLevel, 
	includeComments, 
	dts, 
	useTabs = true
}) {

	let indentStyle = useTabs ? '\t' : '    ';

	const indent = indentStyle.repeat(indentLevel);
	const selfFunction = nsObj.importVarName;
	const children = {};

	Object.keys(nsObj).forEach((key) => {

		if (key !== 'importVarName' && key !== 'jsDocComment') {

			children[key] = nsObj[key];

		}

	});

	const body = [ '{' ];


	for (const key in children) {

		const value = children[key];


		if (typeof value === 'object' && value.hasOwnProperty('importVarName') && Object.keys(value).every((childKey) => childKey === 'importVarName' || childKey === 'jsDocComment')) {

			if (includeComments && value.jsDocComment) {

				const indentedComment = value.jsDocComment
					.split('\n')
					.map((line) => indent + indentStyle + line)
					.join('\n');

				body.push(indentedComment);
			
			}

			body.push(dts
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

			body.push(`${indent}${indentStyle}${key}: ${nestedCode},`);
		
		}
	
	}

	body.push(indent + '}');

	if (selfFunction) {

		return dts
			? `typeof ${selfFunction}`
			: `Object.assign(${selfFunction}, ${body.join('\n')})`;

	}
	
	return body.join('\n');

}