import { useTranslation } from 'react-i18next';
import { Globe, ChevronDown } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

const LanguageSwitcher = () => {
    const { i18n, t } = useTranslation();

    const languages = [
        { code: 'en', name: t('common.english'), flag: '🇺🇸' },
        { code: 'te', name: t('common.telugu'), flag: '🇮🇳' },
        { code: 'hi', name: t('common.hindi'), flag: '🇮🇳' }
    ];

    const currentLanguage = languages.find(lang => lang.code === i18n.language) || languages[0];

    const changeLanguage = (lng: string) => {
        i18n.changeLanguage(lng);
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="flex items-center gap-2 px-2 h-9">
                    <Globe className="h-4 w-4" />
                    <span className="hidden md:inline-block text-xs font-medium uppercase">
                        {i18n.language}
                    </span>
                    <ChevronDown className="h-3 w-3 opacity-50" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-32">
                {languages.map((lang) => (
                    <DropdownMenuItem
                        key={lang.code}
                        className={`cursor-pointer ${i18n.language === lang.code ? 'bg-accent font-medium' : ''}`}
                        onClick={() => changeLanguage(lang.code)}
                    >
                        <span className="mr-2 text-base">{lang.flag}</span>
                        <span>{lang.name}</span>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default LanguageSwitcher;
