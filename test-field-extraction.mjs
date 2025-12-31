import { extractFormFields } from './src/utils/formFieldExtractor';
import { formTemplates } from './src/data/formTemplates';

// Test extraction from Form 3A
const form3AContent = formTemplates["Form 3A"];
console.log("=== Testing Form 3A ===");
console.log("Template exists:", !!form3AContent);
console.log("Template length:", form3AContent?.length || 0);

if (form3AContent) {
    const fields = extractFormFields(form3AContent);
    console.log("\nExtracted Fields:");
    console.log("Total fields found:", fields.length);

    fields.forEach((field, index) => {
        console.log(`\n${index + 1}. ${field.label}`);
        console.log(`   Placeholder: ${field.placeholder}`);
        console.log(`   Field Key: ${field.fieldKey}`);
        console.log(`   Type: ${field.fieldType}`);
    });
}

// Test with Form 4B
const form4BContent = formTemplates["Form 4B"];
console.log("\n\n=== Testing Form 4B ===");
console.log("Template exists:", !!form4BContent);

if (form4BContent) {
    const fields = extractFormFields(form4BContent);
    console.log("\nExtracted Fields:");
    console.log("Total fields found:", fields.length);

    fields.slice(0, 5).forEach((field, index) => {
        console.log(`\n${index + 1}. ${field.label}`);
        console.log(`   Placeholder: ${field.placeholder}`);
    });
}
