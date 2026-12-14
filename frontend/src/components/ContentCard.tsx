import { useSimpleTimer } from "@/hooks/useSimpleTimer";
import { supabase } from "@/lib/supabaseClient";
import {
    ActionIcon,
    Box,
    Card,
    Divider,
    Group,
    Text,
    Tooltip,
    useMantineTheme,
} from "@mantine/core";
import { RichTextEditor } from "@mantine/tiptap";
import { BubbleMenu, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect } from "react";
import { FaBookmark, FaClipboardCheck, FaCopy } from "react-icons/fa6";

interface ContentCardProps {
    title: string;
    content: string;
    iconString: string;
    uuid: string;
}
const ContentCard = (props: ContentCardProps) => {
    const { title, content, iconString, uuid } = props;
    const editor = useEditor({
        extensions: [StarterKit],
        content,
        editable: true,
    });
    const theme = useMantineTheme();

    const accent1Color = `#E69A28`;
    const accent2Color = `#9D3A24`;
    const titleColor = accent2Color;
    const bottomColor = accent1Color;
    const buttonColor = accent2Color;

    const [isCopied, resetCopyTimer] = useSimpleTimer(1000);

    // Content update on prop change
    useEffect(() => {
        if (editor && content !== editor.getHTML()) {
            editor.commands.setContent(content);
        }
    }, [content, editor]);

    const handleBookmark = async () => {
        // Get userData
        const {
            data: { user },
        } = await supabase.auth.getUser();
        if (user == null) {
            console.error("Null User durring bookmark card?");
            return;
        }

        // Insert card using userId
        const { error } = await supabase.from("Cards").insert({
            user_id: user.id,
            id: uuid,
            type: "",
            title: title,
            content: content,
            tags: "",
        });
        if (error) console.error(error);
        else {
            console.log(`Saved card!\nuuid: ${uuid}`);
        }
    };

    return (
        <Box>
            <Card
                pt='lg'
                p='xl'
                pb='lg'
                style={{
                    borderTop: `6px solid ${accent1Color}`,
                    height: "fit-content",
                    borderBottomLeftRadius: "6px",
                    borderBottomRightRadius: "6px",
                }}
                shadow='lg'
                radius='3'
                withBorder
            >
                {/* Content */}
                <Box>
                    <Card.Section mb='-5px'>
                        <Group>
                            {/* <DynamicIcon
                                name={iconString}
                                size={24}
                                color={theme.colors.blue[6]}
                            /> */}
                            <Text
                                contentEditable
                                suppressContentEditableWarning
                                size='lg'
                                fw={1000}
                                spellCheck={false}
                                style={{ color: titleColor }}
                            >
                                {title}
                            </Text>
                        </Group>
                    </Card.Section>
                    <Divider
                        mb={5}
                        mt={3}
                        mx={-20}
                        size='md'
                        color={accent2Color}
                    />
                    <Card.Section>
                        <RichTextEditor
                            variant='subtle'
                            editor={editor}
                            style={{ border: "none" }}
                            spellCheck={false}
                        >
                            {editor && (
                                <BubbleMenu
                                    editor={editor}
                                    tippyOptions={{
                                        placement: "bottom",
                                        animation: "fade",
                                        duration: 250,
                                    }}
                                >
                                    <RichTextEditor.ControlsGroup>
                                        <RichTextEditor.Bold />
                                        <RichTextEditor.Italic />
                                    </RichTextEditor.ControlsGroup>
                                </BubbleMenu>
                            )}
                            <RichTextEditor.Content />
                        </RichTextEditor>
                    </Card.Section>
                </Box>
            </Card>
            <Card
                style={{
                    backgroundColor: bottomColor,
                    borderTopLeftRadius: 0,
                    borderTopRightRadius: 0,
                    // borderRadius: 0,
                    // outline: "2px solid black",
                }}
                radius={6}
                mt={-6}
                mx={1}
            >
                <Card.Section p={5} px='xs'>
                    <Group justify='space-between'>
                        <Group></Group>
                        <Group>
                            <ActionIcon
                                color={isCopied ? "green" : buttonColor}
                                onClick={() => {
                                    if (!editor) return;

                                    const plainText = `${title}\n${editor.getText(
                                        {
                                            blockSeparator: "\n",
                                        },
                                    )}`;

                                    const htmlText = `<strong>${title}</strong>\n\n${editor.getHTML()}`;

                                    const clipBoardItem = new ClipboardItem({
                                        "text/html": new Blob([htmlText], {
                                            type: "text/html",
                                        }),
                                        "text/plain": new Blob([plainText], {
                                            type: "text/plain",
                                        }),
                                    });

                                    navigator.clipboard.write([clipBoardItem]);
                                    resetCopyTimer();
                                }}
                            >
                                <Tooltip
                                    label='Copied!'
                                    opened={isCopied}
                                    position='top'
                                    withArrow
                                >
                                    {isCopied ? (
                                        <FaClipboardCheck />
                                    ) : (
                                        <FaCopy />
                                    )}
                                </Tooltip>
                            </ActionIcon>
                            <ActionIcon
                                onPointerDown={(e) => e.stopPropagation()}
                                onMouseDown={(e) => e.stopPropagation()}
                                onClick={handleBookmark}
                                color={buttonColor}
                            >
                                <FaBookmark />
                            </ActionIcon>
                        </Group>
                    </Group>
                </Card.Section>
            </Card>
        </Box>
    );
};

export default ContentCard;
