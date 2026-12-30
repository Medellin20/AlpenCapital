// Only forward the country code to Next.js. Language choice is resolved at render time.
export default async function visitorCountry(request, context) {
  request.headers.set("x-alpen-country", context.geo?.country?.code || "");
  return context.next();
}

export const config = {
  path: ["/", "/contact", "/demande", "/solutions/*"],
};
