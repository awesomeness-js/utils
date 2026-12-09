export default function buildExportsTree(fileDataList) {

	const flatExports = [];
	const nestedExports = {};

	fileDataList.forEach(({
		parts, functionName, importVarName, jsDocComment 
	}) => {

		const isTopLevelIndex = parts.length === 1 && functionName === 'index';

		if (parts.length === 0 || isTopLevelIndex) {

			flatExports.push({
				functionName: isTopLevelIndex ? parts[0] : functionName,
				importVarName,
				jsDocComment 
			});
		
		} else {

			let current = nestedExports;

			parts.forEach((part) => {

				if (!current[part]) {

					current[part] = {};
				
				}

				current = current[part];
			
			});

			if (functionName === 'index') {

				current.importVarName = importVarName;
				current.jsDocComment = jsDocComment;

			} else {

				current[functionName] = {
					importVarName,
					jsDocComment 
				};

			}
		
		}
	
	});

	for (let i = flatExports.length - 1; i >= 0; i--) {

		const flat = flatExports[i];

		if (nestedExports[flat.functionName]) {

			nestedExports[flat.functionName].importVarName = flat.importVarName;
			nestedExports[flat.functionName].jsDocComment = flat.jsDocComment;
			flatExports.splice(i, 1);

		}

	}

	
	return {
		flatExports,
		nestedExports 
	};

}