export default function buildExportsTree(fileDataList) {

	const positions = new Map();

	const flatExports = [];
	const nestedExports = {};

	fileDataList.forEach(({
		parts, functionName, importVarName, jsDocComment 
	}) => {

		if (parts.length === 0) {

			flatExports.push({
				functionName,
				importVarName,
				jsDocComment 
			});
		
		} else {

			if (parts.length === 1 && functionName === 'index') {

				positions.set(parts[0], flatExports.length);

			}

			let current = nestedExports;

			parts.forEach((part) => {

				if (!current[part]) {

					current[part] = {};
				
				}

				current = current[part];
			
			});
			current[functionName === 'index' ? '__index' : functionName] = {
				importVarName,
				jsDocComment 
			};
		
		}
	
	});
	
	positions.forEach((position, name) => {

		const node = nestedExports[name];

		if (Object.keys(node).length === 1) {

			flatExports.splice(position, 0, {
				functionName: name,
				...node.__index,
			});
			delete nestedExports[name];

		}

	});

	return {
		flatExports,
		nestedExports 
	};

}