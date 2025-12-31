/**
 * Dynamic Form Fields Component
 * Renders input fields based on selected forms
 */

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/utils/formFieldExtractor";

interface DynamicFormFieldsProps {
    fields: FormField[];
    values: Record<string, string>;
    onChange: (fieldKey: string, value: string) => void;
}

export function DynamicFormFields({ fields, values, onChange }: DynamicFormFieldsProps) {
    console.log('🎨 DynamicFormFields rendering with:', {
        fieldsCount: fields.length,
        fields: fields.map(f => f.label),
        valuesCount: Object.keys(values).length
    });

    if (fields.length === 0) {
        console.log('❌ Returning null - no fields');
        return null;
    }

    // Group fields by category for better organization
    const generalFields = fields.filter(f => !f.label.toLowerCase().includes('signature') && !f.label.toLowerCase().includes('seal'));
    const signatureFields = fields.filter(f => f.label.toLowerCase().includes('signature') || f.label.toLowerCase().includes('seal'));

    console.log('✅ Rendering card with', generalFields.length, 'general fields and', signatureFields.length, 'signature fields');

    return (
        <Card className="mt-4">
            <CardHeader>
                <CardTitle>📝 Form-Specific Fields</CardTitle>
                <CardDescription>
                    Fill in the details below based on your selected forms
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {generalFields.map((field) => (
                        <div
                            key={field.fieldKey}
                            className={field.fieldType === 'textarea' ? 'md:col-span-2' : ''}
                        >
                            <Label htmlFor={field.fieldKey} className="text-sm font-medium">
                                {field.label}
                            </Label>

                            {field.fieldType === 'textarea' ? (
                                <Textarea
                                    id={field.fieldKey}
                                    placeholder={`Enter ${field.label.toLowerCase()}`}
                                    value={values[field.fieldKey] || ''}
                                    onChange={(e) => onChange(field.fieldKey, e.target.value)}
                                    className="mt-1 min-h-[100px]"
                                />
                            ) : (
                                <Input
                                    id={field.fieldKey}
                                    type={field.fieldType}
                                    placeholder={`Enter ${field.label.toLowerCase()}`}
                                    value={values[field.fieldKey] || ''}
                                    onChange={(e) => onChange(field.fieldKey, e.target.value)}
                                    className="mt-1"
                                />
                            )}

                            <p className="text-xs text-muted-foreground mt-1">
                                Used in: {field.placeholder}
                            </p>
                        </div>
                    ))}
                </div>

                {signatureFields.length > 0 && (
                    <div className="mt-6 pt-6 border-t">
                        <h4 className="text-sm font-semibold mb-3">Signature & Seal Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {signatureFields.map((field) => (
                                <div key={field.fieldKey}>
                                    <Label htmlFor={field.fieldKey} className="text-sm font-medium">
                                        {field.label}
                                    </Label>
                                    <Input
                                        id={field.fieldKey}
                                        placeholder={`Enter ${field.label.toLowerCase()}`}
                                        value={values[field.fieldKey] || ''}
                                        onChange={(e) => onChange(field.fieldKey, e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                    <p className="text-xs text-muted-foreground">
                        💡 <strong>Tip:</strong> These fields are automatically extracted from your selected forms.
                        Fill them in to customize your tender document. Empty fields will show as placeholders in the final document.
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
