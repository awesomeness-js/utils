export default function buildExportsTree(fileDataList) {

	const flatExports = [];
	const nestedExports = {};

	fileDataList.forEach(({
		parts, functionName, importVarName, jsDocComment 
	}) => {

		if (functionName === 'index' && parts.length > 0) {

			functionName = parts[parts.length - 1];
			parts = parts.slice(0, -1);

		}

		if (parts.length === 0) {

			flatExports.push({
				functionName,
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
			current[functionName] = {
				importVarName,
				jsDocComment 
			};
		
		}
	
	});
	
	return {
		flatExports,
		nestedExports 
	};

}