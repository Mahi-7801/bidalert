
import { formTemplates } from "./data/formTemplates";

const testForm3A = () => {
    const formId = "Form 3A";
    console.log(`Checking content for '${formId}'...`);

    const content = formTemplates[formId];

    if (content) {
        console.log("SUCCESS: Found content:");
        console.log(content.substring(0, 100) + "...");
    } else {
        console.error("FAILURE: Form 3A content not found in formTemplates!");
        console.log("Available keys:", Object.keys(formTemplates));
    }
};

testForm3A();
