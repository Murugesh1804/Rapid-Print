"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import { Download, Upload, FileText, ImageIcon } from "lucide-react"
import JSZip from "jszip"

export default function CertificateGenerator() {
  const [templateImage, setTemplateImage] = useState<string | null>("/images/image.png")
  const [names, setNames] = useState<string[]>([])
  const [currentNameIndex, setCurrentNameIndex] = useState(0)
  const [fontFamily, setFontFamily] = useState("Playfair Display")
  const [fontSize, setFontSize] = useState(72)
  const [textColor, setTextColor] = useState("#1a1a1a")
  const [yPosition, setYPosition] = useState(580)
  const [isGenerating, setIsGenerating] = useState(false)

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

  // Draw certificate preview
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

      // Draw name if available
      if (names.length > 0) {
        const name = names[currentNameIndex]
        ctx.font = `${fontSize}px "${fontFamily}"`
        ctx.fillStyle = textColor
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"

        // Center horizontally, custom Y position
        ctx.fillText(name, canvas.width / 2, yPosition)
      }
    }
    img.src = templateImage
  }, [templateImage, names, currentNameIndex, fontFamily, fontSize, textColor, yPosition])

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

  const handleNamesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const text = event.target?.result as string
        const nameList = text.split("\n").filter((name) => name.trim() !== "")
        setNames(nameList)
        setCurrentNameIndex(0)
      }
      reader.readAsText(file)
    }
  }

  const handleNamesTextChange = (text: string) => {
    const nameList = text.split("\n").filter((name) => name.trim() !== "")
    setNames(nameList)
    setCurrentNameIndex(0)
  }

  const generateCertificate = (name: string): Promise<Blob> => {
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

        // Draw name
        ctx.font = `${fontSize}px "${fontFamily}"`
        ctx.fillStyle = textColor
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(name, canvas.width / 2, yPosition)

        canvas.toBlob((blob) => {
          if (blob) resolve(blob)
        }, "image/png")
      }
      img.src = templateImage
    })
  }

  const handleGenerateAll = async () => {
    if (names.length === 0 || !templateImage) return

    setIsGenerating(true)
    const zip = new JSZip()

    for (const name of names) {
      const blob = await generateCertificate(name)
      const fileName = `certificate_${name.replace(/\s+/g, "_")}.png`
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
    if (names.length === 0 || !templateImage) return

    const blob = await generateCertificate(names[currentNameIndex])
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `certificate_${names[currentNameIndex].replace(/\s+/g, "_")}.png`
    link.click()
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-foreground mb-2 text-balance">Rapid Print</h1>
          <p className="text-muted-foreground text-pretty">
            Create beautiful certificates in bulk with custom fonts, colors, and positioning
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
                  Participant Names
                </CardTitle>
                <CardDescription>Upload a text file or paste names (one per line)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Input id="names-file" type="file" accept=".txt" onChange={handleNamesUpload} />
                </div>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">Or</span>
                  </div>
                </div>
                <Textarea
                  placeholder="John Doe&#10;Jane Smith&#10;Alex Johnson"
                  rows={5}
                  onChange={(e) => handleNamesTextChange(e.target.value)}
                  className="font-mono"
                />
                {names.length > 0 && (
                  <p className="text-sm text-muted-foreground">
                    {names.length} name{names.length !== 1 ? "s" : ""} loaded
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Text Customization</CardTitle>
                <CardDescription>Customize the appearance of names on certificates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="font-family">Font Family</Label>
                  <Select value={fontFamily} onValueChange={setFontFamily}>
                    <SelectTrigger id="font-family">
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

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="font-size">Font Size</Label>
                    <span className="text-sm text-muted-foreground">{fontSize}px</span>
                  </div>
                  <Slider
                    id="font-size"
                    min={24}
                    max={150}
                    step={2}
                    value={[fontSize]}
                    onValueChange={(value) => setFontSize(value[0])}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="y-position">Vertical Position (Y)</Label>
                    <span className="text-sm text-muted-foreground">{yPosition}px</span>
                  </div>
                  <Slider
                    id="y-position"
                    min={100}
                    max={1000}
                    step={10}
                    value={[yPosition]}
                    onValueChange={(value) => setYPosition(value[0])}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="text-color">Text Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="text-color"
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-20 h-10 cursor-pointer"
                    />
                    <Input
                      type="text"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Generate Certificates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  onClick={handleGenerateAll}
                  disabled={names.length === 0 || !templateImage || isGenerating}
                  className="w-full"
                  size="lg"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {isGenerating ? "Generating..." : `Generate All (${names.length})`}
                </Button>
                {names.length > 0 && (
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
                  {names.length > 0 ? (
                    <div className="flex items-center justify-between">
                      <span>
                        Preview for: <strong>{names[currentNameIndex]}</strong>
                      </span>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setCurrentNameIndex(Math.max(0, currentNameIndex - 1))}
                          disabled={currentNameIndex === 0}
                        >
                          Previous
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setCurrentNameIndex(Math.min(names.length - 1, currentNameIndex + 1))}
                          disabled={currentNameIndex === names.length - 1}
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  ) : (
                    "Upload a template and add names to see preview"
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted rounded-lg overflow-hidden">
                  {templateImage ? (
                    <canvas ref={previewCanvasRef} className="w-full h-auto" />
                  ) : (
                    <div className="aspect-[4/3] flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                        <p>Upload a template to see preview</p>
                      </div>
                    </div>
                  )}
                </div>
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
