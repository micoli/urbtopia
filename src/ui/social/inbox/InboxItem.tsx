import { useEffect, useRef, type ReactNode } from 'react';

interface InboxItemProps {
    focused?: boolean;
    children: ReactNode;
}

export function InboxItem({focused = false, children}: InboxItemProps) {
    const item = useRef<HTMLLIElement>(null);
    useEffect(() => {
        if (!focused) return;
        item.current?.focus();
        item.current?.scrollIntoView({block: 'nearest'});
    }, [focused]);
    return <li className="exchange-offer" ref={item} tabIndex={focused ? -1 : undefined} data-focused={focused || undefined}>{children}</li>;
}
