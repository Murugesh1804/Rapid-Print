"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Download, Upload, FileText, ImageIcon, GripVertical, Plus, Trash2, Info } from "lucide-react"
import JSZip from "jszip"
import * as XLSX from "xlsx"

type FieldConfig = {
  id: string
  columnName: string
  x: number
  y: number
  fontSize: number
  fontFamily: string
  color: string
  enabled: boolean
}

type ParticipantData = Record<string, string>

export default function CertificateGenerator() {
  const [templateImage, setTemplateImage] = useState<string | null>("/images/image.png")
  const [participants, setParticipants] = useState<ParticipantData[]>([])
  const [columns, setColumns] = useState<string[]>([])
  const [currentParticipantIndex, setCurrentParticipantIndex] = useState(0)
  const [fieldConfigs, setFieldConfigs] = useState<FieldConfig[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [draggingFieldId, setDraggingFieldId] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const previewCanvasRef = useRef<HTMLCanvasElement>(null)

  // Font families available
  const fontFamilies = [
    "Playfair Display",
    "Great Vibes",
    "Cinzel",
    "Cormorant Garamond",
    "Libre Baskerville",
    "Montserrat",
    "Abril Fatface",
    "Dancing Script",
  ]

  // Load fonts
  useEffect(() => {
    const link = document.createElement("link")
    link.href =
      "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Great+Vibes&family=Cinzel:wght@400;700&family=Cormorant+Garamond:wght@400;700&family=Libre+Baskerville:wght@400;700&family=Montserrat:wght@400;700&family=Abril+Fatface&family=Dancing+Script:wght@400;700&display=swap"
    link.rel = "stylesheet"
    document.head.appendChild(link)
  }, [])

  useEffect(() => {
    if (!previewCanvasRef.current || !templateImage) return

    const canvas = previewCanvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height

      // Draw template
      ctx.drawImage(img, 0, 0)

      if (participants.length > 0) {
        const participant = participants[currentParticipantIndex]

        fieldConfigs.forEach((field) => {
          if (!field.enabled) return

          const text = String(participant[field.columnName] || "")
          ctx.font = `${field.fontSize}px "${field.fontFamily}"`
          ctx.fillStyle = field.color
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"

          // Check if text contains \n for double line
          if (text.includes("\\n")) {
            const lines = text.split("\\n")
            const lineHeight = field.fontSize * 1.2
            lines.forEach((line, index) => {
              const yOffset = (index - (lines.length - 1) / 2) * lineHeight
              ctx.fillText(line, field.x, field.y + yOffset)
            })
          } else {
            ctx.fillText(text, field.x, field.y)
          }
        })
      }
    }
    img.src = templateImage
  }, [templateImage, participants, currentParticipantIndex, fieldConfigs])

  const handleTemplateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setTemplateImage(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDataUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const data = event.target?.result
      const workbook = XLSX.read(data, { type: "binary" })
      const sheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[sheetName]
      const jsonData = XLSX.utils.sheet_to_json(worksheet) as ParticipantData[]

      if (jsonData.length > 0) {
        const cols = Object.keys(jsonData[0])
        setColumns(cols)
        setParticipants(jsonData)
        setCurrentParticipantIndex(0)

        // Create default field configs for each column
        const defaultFields: FieldConfig[] = cols.map((col, index) => ({
          id: `field-${index}`,
          columnName: col,
          x: 512, // Center of typical certificate
          y: 400 + index * 100, // Stack vertically with 100px spacing
          fontSize: 48,
          fontFamily: "Playfair Display",
          color: "#1a1a1a",
          enabled: true,
        }))
        setFieldConfigs(defaultFields)
      }
    }
    reader.readAsBinaryString(file)
  }

  const updateFieldConfig = (id: string, updates: Partial<FieldConfig>) => {
    setFieldConfigs((prev) => prev.map((field) => (field.id === id ? { ...field, ...updates } : field)))
  }

  const addField = () => {
    if (columns.length === 0) return

    const newField: FieldConfig = {
      id: `field-${Date.now()}`,
      columnName: columns[0],
      x: 512,
      y: 400,
      fontSize: 48,
      fontFamily: "Playfair Display",
      color: "#1a1a1a",
      enabled: true,
    }
    setFieldConfigs([...fieldConfigs, newField])
  }

  const removeField = (id: string) => {
    setFieldConfigs((prev) => prev.filter((field) => field.id !== id))
  }

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!previewCanvasRef.current) return

    const canvas = previewCanvasRef.current
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const mouseX = (e.clientX - rect.left) * scaleX
    const mouseY = (e.clientY - rect.top) * scaleY

    // Find which field was clicked
    for (const field of fieldConfigs) {
      if (!field.enabled) continue

      const ctx = canvas.getContext("2d")
      if (!ctx) continue

      ctx.font = `${field.fontSize}px "${field.fontFamily}"`
      const text = participants[currentParticipantIndex]?.[field.columnName] || ""
      const metrics = ctx.measureText(text)
      const textWidth = metrics.width
      const textHeight = field.fontSize

      // Check if click is within text bounds
      if (
        mouseX >= field.x - textWidth / 2 &&
        mouseX <= field.x + textWidth / 2 &&
        mouseY >= field.y - textHeight / 2 &&
        mouseY <= field.y + textHeight / 2
      ) {
        setDraggingFieldId(field.id)
        setDragOffset({ x: mouseX - field.x, y: mouseY - field.y })
        break
      }
    }
  }

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!draggingFieldId || !previewCanvasRef.current) return

    const canvas = previewCanvasRef.current
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const mouseX = (e.clientX - rect.left) * scaleX
    const mouseY = (e.clientY - rect.top) * scaleY

    updateFieldConfig(draggingFieldId, {
      x: mouseX - dragOffset.x,
      y: mouseY - dragOffset.y,
    })
  }

  const handleCanvasMouseUp = () => {
    setDraggingFieldId(null)
  }

  const generateCertificate = (participant: ParticipantData): Promise<Blob> => {
    return new Promise((resolve) => {
      if (!canvasRef.current || !templateImage) return

      const canvas = canvasRef.current
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      const img = new Image()
      img.crossOrigin = "anonymous"
      img.onload = () => {
        canvas.width = img.width
        canvas.height = img.height

        // Draw template
        ctx.drawImage(img, 0, 0)

        fieldConfigs.forEach((field) => {
          if (!field.enabled) return

          const text = String(participant[field.columnName] || "")
          ctx.font = `${field.fontSize}px "${field.fontFamily}"`
          ctx.fillStyle = field.color
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"

          // Handle double line
          if (text.includes("\\n")) {
            const lines = text.split("\\n")
            const lineHeight = field.fontSize * 1.2
            lines.forEach((line, index) => {
              const yOffset = (index - (lines.length - 1) / 2) * lineHeight
              ctx.fillText(line, field.x, field.y + yOffset)
            })
          } else {
            ctx.fillText(text, field.x, field.y)
          }
        })

        canvas.toBlob((blob) => {
          if (blob) resolve(blob)
        }, "image/png")
      }
      img.src = templateImage
    })
  }

  const handleGenerateAll = async () => {
    if (participants.length === 0 || !templateImage) return

    setIsGenerating(true)
    const zip = new JSZip()

    for (const participant of participants) {
      const blob = await generateCertificate(participant)
      const fileName = `certificate_${participant[columns[0]]?.replace(/\s+/g, "_") || Date.now()}.png`
      zip.file(fileName, blob)
    }

    const content = await zip.generateAsync({ type: "blob" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(content)
    link.download = "certificates.zip"
    link.click()

    setIsGenerating(false)
  }

  const handleDownloadSingle = async () => {
    if (participants.length === 0 || !templateImage) return

    const blob = await generateCertificate(participants[currentParticipantIndex])
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `certificate_${participants[currentParticipantIndex][columns[0]]?.replace(/\s+/g, "_") || Date.now()}.png`
    link.click()
  }

  const downloadSampleCSV = () => {
    const link = document.createElement("a")
    link.href = "/sample-data.csv"
    link.download = "sample-certificate-data.csv"
    link.click()
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-foreground mb-2 text-balance">Rapid Print</h1>
          <p className="text-muted-foreground text-pretty">
            Create beautiful certificates with multiple fields from CSV/Excel data
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Panel - Controls */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="w-5 h-5" />
                  Upload Template
                </CardTitle>
                <CardDescription>Upload your certificate template image (PNG, JPG)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer">
                  <Input
                    id="template"
                    type="file"
                    accept="image/*"
                    onChange={handleTemplateUpload}
                    className="hidden"
                  />
                  <Label htmlFor="template" className="cursor-pointer">
                    <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Click to upload or drag and drop</p>
                  </Label>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Participant Data
                </CardTitle>
                <CardDescription>Upload CSV or Excel file with columns: name, college, title, etc.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-blue-900 dark:text-blue-100">
                      <p className="font-medium mb-1">Tips for multi-line text:</p>
                      <p className="text-blue-700 dark:text-blue-300">
                        Use <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">\n</code> in your CSV cells to
                        create double lines
                      </p>
                      <Button
                        onClick={downloadSampleCSV}
                        variant="link"
                        className="h-auto p-0 mt-1 text-blue-600 dark:text-blue-400"
                      >
                        Download sample CSV template
                      </Button>
                    </div>
                  </div>
                </div>
                <div>
                  <Input id="data-file" type="file" accept=".csv,.xlsx,.xls" onChange={handleDataUpload} />
                </div>
                {participants.length > 0 && (
                  <div className="text-sm space-y-1">
                    <p className="text-muted-foreground">
                      {participants.length} participant{participants.length !== 1 ? "s" : ""} loaded
                    </p>
                    <p className="text-muted-foreground">
                      Columns: <span className="font-medium">{columns.join(", ")}</span>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {fieldConfigs.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Field Configuration</CardTitle>
                      <CardDescription>Drag fields in preview or use sliders to adjust position</CardDescription>
                    </div>
                    <Button onClick={addField} size="sm" variant="outline">
                      <Plus className="w-4 h-4 mr-1" />
                      Add Field
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 max-h-[600px] overflow-y-auto">
                  {fieldConfigs.map((field) => (
                    <div
                      key={field.id}
                      className="border border-border rounded-lg p-4 space-y-3 hover:border-primary transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <GripVertical className="w-4 h-4 text-muted-foreground" />
                          <Label className="font-semibold">{field.columnName}</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Input
                            type="checkbox"
                            checked={field.enabled}
                            onChange={(e) => updateFieldConfig(field.id, { enabled: e.target.checked })}
                            className="w-4 h-4"
                          />
                          <Button
                            onClick={() => removeField(field.id)}
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0"
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs">Column</Label>
                          <Select
                            value={field.columnName}
                            onValueChange={(value) => updateFieldConfig(field.id, { columnName: value })}
                          >
                            <SelectTrigger className="h-8 text-sm">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {columns.map((col) => (
                                <SelectItem key={col} value={col}>
                                  {col}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1">
                          <Label className="text-xs">Font</Label>
                          <Select
                            value={field.fontFamily}
                            onValueChange={(value) => updateFieldConfig(field.id, { fontFamily: value })}
                          >
                            <SelectTrigger className="h-8 text-sm">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {fontFamilies.map((font) => (
                                <SelectItem key={font} value={font} style={{ fontFamily: font }}>
                                  {font}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs">X: {field.x}px</Label>
                          <Slider
                            min={0}
                            max={1024}
                            step={5}
                            value={[field.x]}
                            onValueChange={(value) => updateFieldConfig(field.id, { x: value[0] })}
                          />
                        </div>

                        <div className="space-y-1">
                          <Label className="text-xs">Y: {field.y}px</Label>
                          <Slider
                            min={0}
                            max={1024}
                            step={5}
                            value={[field.y]}
                            onValueChange={(value) => updateFieldConfig(field.id, { y: value[0] })}
                          />
                        </div>

                        <div className="space-y-1">
                          <Label className="text-xs">Size: {field.fontSize}px</Label>
                          <Slider
                            min={16}
                            max={120}
                            step={2}
                            value={[field.fontSize]}
                            onValueChange={(value) => updateFieldConfig(field.id, { fontSize: value[0] })}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Color</Label>
                        <div className="flex gap-2">
                          <Input
                            type="color"
                            value={field.color}
                            onChange={(e) => updateFieldConfig(field.id, { color: e.target.value })}
                            className="w-16 h-8 cursor-pointer"
                          />
                          <Input
                            type="text"
                            value={field.color}
                            onChange={(e) => updateFieldConfig(field.id, { color: e.target.value })}
                            className="flex-1 h-8 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Generate Certificates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  onClick={handleGenerateAll}
                  disabled={participants.length === 0 || !templateImage || isGenerating}
                  className="w-full"
                  size="lg"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {isGenerating ? "Generating..." : `Generate All (${participants.length})`}
                </Button>
                {participants.length > 0 && (
                  <Button
                    onClick={handleDownloadSingle}
                    disabled={!templateImage}
                    variant="outline"
                    className="w-full bg-transparent"
                  >
                    Download Current Preview
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Preview */}
          <div className="lg:sticky lg:top-8 lg:self-start">
            <Card>
              <CardHeader>
                <CardTitle>Certificate Preview</CardTitle>
                <CardDescription>
                  {participants.length > 0 ? (
                    <div className="flex items-center justify-between">
                      <span className="text-sm">
                        Preview {currentParticipantIndex + 1} of {participants.length}
                      </span>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setCurrentParticipantIndex(Math.max(0, currentParticipantIndex - 1))}
                          disabled={currentParticipantIndex === 0}
                        >
                          Previous
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            setCurrentParticipantIndex(Math.min(participants.length - 1, currentParticipantIndex + 1))
                          }
                          disabled={currentParticipantIndex === participants.length - 1}
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  ) : (
                    "Upload template and data to see preview"
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted rounded-lg overflow-hidden relative">
                  {templateImage ? (
                    <>
                      <canvas
                        ref={previewCanvasRef}
                        className="w-full h-auto cursor-move"
                        onMouseDown={handleCanvasMouseDown}
                        onMouseMove={handleCanvasMouseMove}
                        onMouseUp={handleCanvasMouseUp}
                        onMouseLeave={handleCanvasMouseUp}
                      />
                      {participants.length > 0 && (
                        <div className="absolute top-2 right-2 bg-background/80 backdrop-blur-sm px-2 py-1 rounded text-xs text-muted-foreground">
                          Click and drag text to reposition
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="aspect-[4/3] flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                        <p>Upload a template to see preview</p>
                      </div>
                    </div>
                  )}
                </div>
                {participants.length > 0 && (
                  <div className="mt-4 p-3 bg-muted rounded-lg">
                    <p className="text-xs font-semibold mb-2">Current Data:</p>
                    <div className="space-y-1 text-xs">
                      {Object.entries(participants[currentParticipantIndex]).map(([key, value]) => (
                        <div key={key} className="flex gap-2">
                          <span className="font-medium">{key}:</span>
                          <span className="text-muted-foreground">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Hidden canvas for generating certificates */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}
