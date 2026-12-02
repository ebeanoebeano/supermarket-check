import { createSwaggerSpec } from "next-swagger-doc";

export const getApiDocs = async () => {
  const spec = createSwaggerSpec({
    definition: {
      openapi: "3.0.0",
      info: {
        title: "JOVIT API",
        version: "1.0",
      },
      tags: [
        { name: "Auth", description: "Authentication & authorization" },
        { name: "User", description: "User-related endpoints" },
        { name: "Admin", description: "Admin-only endpoints" },
        { name: "Products", description: "Items & categories" },
        { name: "Orders", description: "Orders management" },
        { name: "Payments", description: "Payment operations" },
        { name: "General", description: "Misc endpoints" },
        { name: "Webhooks", description: "External webhooks" },
      ],
      components: {
        securitySchemes: {
          BearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
      },
      security: [],
    },
    apiFolder: "app/api", // Scans the App Router API folder
  });
  return spec;
};
