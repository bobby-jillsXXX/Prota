"use strict";
/**
 *
 * @param {string} input
 * @param {string} template Template for a search query.
 * @returns {string} Fully qualified URL
 */
function search(input, template) {
	input = input.trim();
	try {
		// input is a valid URL:
		// eg: https://example.com, https://example.com/test?q=param
		return new URL(input).toString();
	} catch (err) {
		// input was not a valid URL
	}

	try {
		// input is a valid URL when https:// is added to the start:
		// eg: example.com, www.example.com
		const httpsUrl = new URL(`https://${input}`);
		if (httpsUrl.hostname.includes(".")) return httpsUrl.toString();
	} catch (err) {
		// input was not valid HTTPS URL
	}

	try {
		// fallback to http:// for hostnames without HTTPS availability
		const httpUrl = new URL(`http://${input}`);
		if (httpUrl.hostname.includes(".")) return httpUrl.toString();
	} catch (err) {
		// input was not valid HTTP URL
	}

	// input may have been a valid URL, however the hostname was invalid

	// Attempts to convert the input to a fully qualified URL have failed
	// Treat the input as a search query
	return template.replace("%s", encodeURIComponent(input));
}
