'use client';

import {
  useCreateMyAddress,
  useDeleteMyAddress,
  useGetMyAddresses,
  useSetMyAddressAsDefault,
} from '@ecomerece/frontend';
import type { createMyAddressDtoType } from '@ecomerece/shared';
import { MapPin, Star, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { PageContainer, PageHeader } from '@/components/page-header';
import { QueryState } from '@/components/query-state';
import { useToast } from '@/components/toast-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDate } from '@/lib/utils';

const emptyForm: createMyAddressDtoType = {
  streetAddress: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
};

export function AddressesView() {
  const query = useGetMyAddresses();
  const create = useCreateMyAddress();
  const remove = useDeleteMyAddress();
  const setDefault = useSetMyAddressAsDefault();
  const toast = useToast();

  const [form, setForm] = useState<createMyAddressDtoType>(emptyForm);
  const addresses = query.data ?? [];

  function update(field: keyof createMyAddressDtoType, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    create.mutate(form, {
      onSuccess: () => {
        setForm(emptyForm);
        toast({ tone: 'success', title: 'Address saved' });
      },
      onError: (error) =>
        toast({
          tone: 'error',
          title: 'Could not save the address',
          description: error instanceof Error ? error.message : 'Please check the fields.',
        }),
    });
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Account"
        title="Delivery addresses"
        description="Add the places you want orders delivered. The default address is selected at checkout."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
        <div>
          <QueryState
            isLoading={query.isLoading}
            error={query.error}
            isEmpty={addresses.length === 0}
            emptyTitle="No addresses saved"
            emptyMessage="Add your first delivery address using the form."
            onRetry={() => void query.refetch()}
          >
            <ul className="space-y-3">
              {addresses.map((address) => {
                const isDefault = Boolean(address.defaultDate);
                return (
                  <li
                    key={address.id}
                    className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
                        <MapPin className="size-5" aria-hidden />
                      </span>
                      <div>
                        <p className="font-semibold">{address.fullAddress}</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Added {formatDate(address.createdAt)}
                        </p>
                        {isDefault ? (
                          <Badge tone="success" className="mt-2">
                            <Star className="size-3" aria-hidden /> Default
                          </Badge>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {!isDefault ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDefault.mutate(address.id)}
                          disabled={setDefault.isPending}
                        >
                          Make default
                        </Button>
                      ) : null}
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Delete address"
                        onClick={() => {
                          if (!window.confirm('Delete this address?')) return;
                          remove.mutate(address.id);
                        }}
                        disabled={remove.isPending}
                      >
                        <Trash2 aria-hidden />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </QueryState>
        </div>

        <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-lg font-extrabold tracking-tight">Add an address</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            We only use this to deliver your orders.
          </p>

          <div className="mt-4 space-y-3">
            <div>
              <label htmlFor="streetAddress" className="text-sm font-semibold">
                Street address
              </label>
              <Input
                id="streetAddress"
                value={form.streetAddress}
                onChange={(event) => update('streetAddress', event.target.value)}
                required
                autoComplete="street-address"
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="city" className="text-sm font-semibold">
                  City
                </label>
                <Input
                  id="city"
                  value={form.city}
                  onChange={(event) => update('city', event.target.value)}
                  required
                  autoComplete="address-level2"
                  className="mt-1"
                />
              </div>
              <div>
                <label htmlFor="state" className="text-sm font-semibold">
                  State
                </label>
                <Input
                  id="state"
                  value={form.state}
                  onChange={(event) => update('state', event.target.value)}
                  required
                  autoComplete="address-level1"
                  className="mt-1"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="postalCode" className="text-sm font-semibold">
                  Postal code
                </label>
                <Input
                  id="postalCode"
                  value={form.postalCode}
                  onChange={(event) => update('postalCode', event.target.value)}
                  required
                  autoComplete="postal-code"
                  className="mt-1"
                />
              </div>
              <div>
                <label htmlFor="country" className="text-sm font-semibold">
                  Country
                </label>
                <Input
                  id="country"
                  value={form.country}
                  onChange={(event) => update('country', event.target.value)}
                  required
                  autoComplete="country-name"
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          <Button type="submit" className="mt-4 w-full" disabled={create.isPending}>
            {create.isPending ? 'Saving…' : 'Save address'}
          </Button>
        </form>
      </div>
    </PageContainer>
  );
}
