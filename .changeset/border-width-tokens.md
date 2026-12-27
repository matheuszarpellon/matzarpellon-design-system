---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

Adiciona os tokens de espessura de borda `--mz-border-width-default` (contorno de superfícies: Card, Dialog, AlertDialog, Drawer, Popover, listas do Select, Combobox e DropdownMenu, Alert, Toast), `--mz-border-width-divider` (linhas da Table, do Accordion e das Tabs, Separator, bordas da Sidebar, BottomNav e ActionBar) e `--mz-border-width-control` (Input, Textarea, Select, Combobox, NativeSelect, FileInput, Checkbox, Radio, Switch, Button com borda e ToggleGroup), todos com 1px. Todo componente com borda passa a ler um deles, então um tema engrossa as bordas sem `className` em cada uso. O botão do Switch acompanha a espessura da borda e continua dentro da trilha. Nada muda visualmente enquanto o tema não os sobrescreve.
