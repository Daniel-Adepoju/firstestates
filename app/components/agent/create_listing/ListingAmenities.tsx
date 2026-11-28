import React from "react"

export default function ListingAmenities({ listingDeets, handleInputChange, inputRef }: any) {
  if (!listingDeets) return null

  const fields = [
    { key: "bedrooms", label: "Bedrooms" },
    { key: "bathrooms", label: "Bathrooms" },
    { key: "toilets", label: "Toilets" },
  ]

  return (
    <div className="form_group amenities">
      {/* <label className="group_label font-semibold">Amenities</label> */}
      <div className="items flex flex-row gap-4">
        {fields.map((f) => (
          <div
            key={f.key}
            className="flex flex-col gap-0.5 justify-center items-center"
          >
            <label
              className="font-semibold mb-0.5 text-center text-xs"
              htmlFor={f.key}
            >
              {f.label}
            </label>
            <input
              ref={inputRef}
              id={f.key}
              name={f.key}
              type="number"
              placeholder="0"
              value={listingDeets[f.key].value || ""}
              onChange={(e) => (listingDeets[f.key].value = e.target.value)}
              className="border rounded-lg p-2 dark:text-white dark:bg-darkGray"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
